/**
 * Website checkout → POS public orders API (Mongo).
 * Firebase orders collection is no longer used.
 */
import { createPosOrder } from "../pos/pos-api";
import { productImage } from "../../components/dressify/format";

const mapPaymentMethod = (method) => {
  const m = String(method || "").toLowerCase();
  if (m.includes("easy")) return "EasyPaisa";
  if (m === "cod" || m.includes("cash")) return "COD";
  return method || "COD";
};

/**
 * @param {Array} cartItems
 * @param {object} customerInfo
 * @param {object} paymentInfo
 * @param {{ shipping?: number, tax?: number, total?: number }} [costs]
 */
export const createOrder = async (
  cartItems,
  customerInfo,
  paymentInfo,
  costs = {}
) => {
  try {
    const items = (cartItems || []).map((item) => {
      const quantity = parseInt(item.quantity || item.qty || 1, 10) || 1;
      const unitPrice = parseFloat(item.unitPrice || item.price || 0) || 0;
      return {
        productId: String(item.inventoryId || item.id || ""),
        productName: item.productName || item.title || "Product",
        size: item.size || "One Size",
        color: item.color || item.selectedColor || "",
        quantity,
        unitPrice,
        imageUrl: item.imageUrl || productImage(item) || "",
      };
    });

    if (!items.length) {
      return { success: false, error: "Cart is empty" };
    }
    if (items.some((i) => !i.productId)) {
      return { success: false, error: "Cart items missing product id" };
    }

    const email = String(customerInfo?.email || "").trim();
    if (!email) {
      return { success: false, error: "Customer email is required" };
    }

    const subtotal = items.reduce(
      (sum, i) => sum + i.unitPrice * i.quantity,
      0
    );
    const shipping = parseFloat(costs.shipping ?? 249) || 0;
    const tax = parseFloat(costs.tax ?? 0) || 0;
    const totalAmount =
      parseFloat(costs.total) || subtotal + shipping + tax;

    const shippingAddress =
      customerInfo.address ||
      [
        customerInfo.shipping?.fullAddress,
        customerInfo.shipping?.city,
        customerInfo.shipping?.state,
        customerInfo.shipping?.postalCode
          ? `Postal Code: ${customerInfo.shipping.postalCode}`
          : null,
        customerInfo.shipping?.country,
      ]
        .filter(Boolean)
        .join(", ");

    const payload = {
      customer: {
        name: customerInfo.name || "",
        email,
        phone: customerInfo.phone || "",
      },
      shippingAddress: shippingAddress || "",
      paymentMethod: mapPaymentMethod(paymentInfo?.method),
      items,
      subtotal,
      shipping,
      tax,
      totalAmount,
      sendEmail: true,
      notes: customerInfo.notes || "",
    };

    const data = await createPosOrder(payload);
    const order = data.order || data.data || data;

    return {
      success: true,
      data: {
        id: order.id || order._id || "",
        orderNumber: order.orderNumber || "",
        status: order.status || "Pending",
        ...order,
      },
    };
  } catch (error) {
    console.error("Error creating POS order:", error);
    return {
      success: false,
      error: error.message || "Failed to place order",
    };
  }
};
