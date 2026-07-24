import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "../../firebase/config";

const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
};

export const createOrder = async (cartItems, customerInfo, paymentInfo, costs = {}) => {
  try {
    const ordersCollection = collection(db, "orders");
    const subtotal = cartItems.reduce(
      (sum, item) =>
        sum +
        parseFloat(item.unitPrice || 0) * parseInt(item.quantity || item.qty || 0, 10),
      0
    );
    const shipping = parseFloat(costs.shipping ?? 249) || 0;
    const tax = parseFloat(costs.tax ?? 0) || 0;

    const orderData = {
      orderNumber: generateOrderNumber(),
      customerId: customerInfo.customerId || null,
      customer: {
        name: customerInfo.name || "",
        email: customerInfo.email || "",
        phone: customerInfo.phone || "",
      },
      items: cartItems.map((item) => ({
        productName: item.productName || item.title,
        sku: item.sku || "",
        size: item.size || "One Size",
        quantity: item.quantity || item.qty || 1,
        unitPrice: item.unitPrice || item.total / (item.qty || 1) || 0,
        imageUrl: item.imageUrl || item.images?.[0]?.src || "",
        inventoryId: item.inventoryId || item.id,
      })),
      totalAmount: subtotal + shipping + tax,
      subtotal,
      shipping,
      tax,
      paymentMethod: paymentInfo.method || "Cash on Delivery",
      paymentStatus: paymentInfo.status || "Pending",
      status: "Pending",
      shippingAddress: customerInfo.address || "",
      shippingDetails: customerInfo.shipping || null,
      trackingNumber: null,
      notes: customerInfo.notes || "",
      orderDate: Timestamp.now(),
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    const docRef = await addDoc(ordersCollection, orderData);

    return {
      success: true,
      data: {
        id: docRef.id,
        ...orderData,
      },
    };
  } catch (error) {
    console.error("Error creating order:", error);
    return {
      success: false,
      error: error.message,
    };
  }
};
