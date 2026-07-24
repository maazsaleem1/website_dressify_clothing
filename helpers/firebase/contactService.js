import { collection, addDoc, Timestamp } from "firebase/firestore";
import { db } from "../../firebase/config";

/**
 * Save contact / support message for admin panel.
 * Collection: contactMessages
 */
export const submitContactMessage = async (payload) => {
  try {
    const docRef = await addDoc(collection(db, "contactMessages"), {
      firstName: payload.firstName || "",
      lastName: payload.lastName || "",
      phone: payload.phone || "",
      email: payload.email || "",
      message: payload.message || "",
      status: "new", // admin can mark: new | read | resolved
      source: "storefront-contact",
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });

    return {
      success: true,
      data: { id: docRef.id },
    };
  } catch (error) {
    console.error("Error submitting contact message:", error);
    return {
      success: false,
      error: error.message || "Failed to send message",
    };
  }
};
