const EMAILJS_CONFIG = {
  serviceId: "service_nzioc7a",
  templateId: "template_e7ha0k3",
  publicKey: "hV25LzOUnqnnf2yMr",
};

const CURRENCY = "Rs.";

const formatPrice = (price) => {
  const numPrice = parseFloat(price) || 0;
  const formatted = numPrice.toLocaleString("en-PK", {
    maximumFractionDigits: 0,
  });
  return `${CURRENCY} ${formatted}`;
};

const formatOrderDate = () =>
  new Date().toLocaleDateString("en-PK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

/**
 * Paste docs/email-templates/order-confirmation.html into EmailJS.
 * Money fields use flat keys: cost_shipping, cost_tax, cost_total.
 */
export const sendOrderConfirmationEmail = async (
  orderData,
  orderItems,
  costs,
  customerInfo = {}
) => {
  try {
    const emailjs = (await import("@emailjs/browser")).default;
    emailjs.init(EMAILJS_CONFIG.publicKey);

    const info = typeof customerInfo === "object" ? customerInfo : {};
    const customerEmail =
      typeof customerInfo === "string"
        ? customerInfo
        : info.email || "";

    const orders = orderItems.map((item) => {
      let imageUrl = item.imageUrl || item.images?.[0]?.src || "";
      if (imageUrl && !imageUrl.startsWith("http")) {
        imageUrl = `https://${imageUrl}`;
      }
      if (!imageUrl || !imageUrl.trim()) {
        imageUrl = "https://via.placeholder.com/64x64?text=No+Image";
      }

      const qty = parseInt(item.quantity || item.qty || 1, 10) || 1;
      const unit = parseFloat(item.unitPrice || 0) || 0;
      const size = item.size && item.size !== "One Size" ? item.size : "";

      return {
        image_url: imageUrl,
        name: item.productName || item.title || "Product",
        units: qty,
        size,
        size_label: size ? ` · Size: ${size}` : "",
        price: formatPrice(unit * qty),
      };
    });

    const costShipping = formatPrice(costs.shipping || 0);
    const costTax = formatPrice(costs.tax || 0);
    const costTotal = formatPrice(costs.total || 0);

    const templateParams = {
      order_id: orderData.orderNumber || orderData.id,
      orders,
      cost_shipping: costShipping,
      cost_tax: costTax,
      cost_total: costTotal,
      cost: {
        shipping: costShipping,
        tax: costTax,
        total: costTotal,
      },
      currency: CURRENCY,
      email: customerEmail,
      customer_name: info.name || "Customer",
      customer_phone: info.phone || "",
      shipping_address: info.address || orderData.shippingAddress || "",
      payment_method:
        orderData.paymentMethod || info.paymentMethod || "Cash on Delivery",
      order_date: formatOrderDate(),
      status_message:
        "We've received your order and will send tracking when it ships.",
      website_link:
        (typeof window !== "undefined" && window.location.origin) ||
        "https://dressify.com",
    };

    const response = await emailjs.send(
      EMAILJS_CONFIG.serviceId,
      EMAILJS_CONFIG.templateId,
      templateParams
    );

    return {
      success: true,
      message: "Order confirmation email sent successfully",
      response,
    };
  } catch (error) {
    console.error("Error sending order confirmation email:", error);
    return {
      success: false,
      error: error.message || "Failed to send confirmation email",
    };
  }
};
