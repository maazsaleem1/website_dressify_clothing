import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../firebase/config";

export const getCart = async (sessionId) => {
  try {
    const cartDoc = doc(db, "carts", sessionId);
    const cartSnapshot = await getDoc(cartDoc);

    if (cartSnapshot.exists()) {
      return { success: true, data: cartSnapshot.data().items || [] };
    }

    await setDoc(cartDoc, {
      sessionId,
      items: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { success: true, data: [] };
  } catch (error) {
    console.error("Error getting cart:", error);
    return { success: false, error: error.message, data: [] };
  }
};

export const addToCart = async (sessionId, product, size, quantity = 1) => {
  try {
    const cartDoc = doc(db, "carts", sessionId);
    const cartSnapshot = await getDoc(cartDoc);

    let cartData;
    if (cartSnapshot.exists()) {
      cartData = cartSnapshot.data();
    } else {
      cartData = {
        sessionId,
        items: [],
        createdAt: Timestamp.now(),
      };
    }

    const color = product.selectedColor || product.color || "";
    const items = cartData.items || [];
    const existingIndex = items.findIndex(
      (item) =>
        item.inventoryId === product.id &&
        item.size === size &&
        (item.color || "") === color
    );

    if (existingIndex >= 0) {
      items[existingIndex].quantity =
        (items[existingIndex].quantity || 0) + quantity;
    } else {
      let imageUrl = product.imageUrl || "";
      if ((!imageUrl || !imageUrl.trim()) && product.images?.[0]?.src) {
        imageUrl = product.images[0].src;
      }

      const unitPrice =
        product.onlinePrice ||
        product.unitPrice ||
        (product.price || 0) -
          ((product.price || 0) * (product.discount || 0)) / 100;

      items.push({
        id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        inventoryId: product.id,
        productName: product.productName || product.title || "Unnamed Product",
        sku: product.sku || "",
        size,
        color,
        quantity,
        unitPrice: unitPrice || 0,
        imageUrl,
        addedAt: Timestamp.now(),
      });
    }

    await setDoc(
      cartDoc,
      {
        ...cartData,
        items,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );

    return { success: true };
  } catch (error) {
    console.error("Error adding to cart:", error);
    return { success: false, error: error.message };
  }
};

export const updateCartItem = async (sessionId, itemId, newQuantity) => {
  try {
    const cartDoc = doc(db, "carts", sessionId);
    const cartSnapshot = await getDoc(cartDoc);
    if (!cartSnapshot.exists()) {
      return { success: false, error: "Cart not found" };
    }

    const cartData = cartSnapshot.data();
    const items = cartData.items || [];
    const itemIndex = items.findIndex((item) => item.id === itemId);
    if (itemIndex < 0) {
      return { success: false, error: "Item not found in cart" };
    }

    items[itemIndex].quantity = newQuantity;
    items[itemIndex].updatedAt = Timestamp.now();

    await updateDoc(cartDoc, {
      items,
      updatedAt: Timestamp.now(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error updating cart item:", error);
    return { success: false, error: error.message };
  }
};

export const removeFromCart = async (sessionId, itemId) => {
  try {
    const cartDoc = doc(db, "carts", sessionId);
    const cartSnapshot = await getDoc(cartDoc);
    if (!cartSnapshot.exists()) {
      return { success: false, error: "Cart not found" };
    }

    const cartData = cartSnapshot.data();
    const items = (cartData.items || []).filter((item) => item.id !== itemId);

    await updateDoc(cartDoc, {
      items,
      updatedAt: Timestamp.now(),
    });

    return { success: true };
  } catch (error) {
    console.error("Error removing from cart:", error);
    return { success: false, error: error.message };
  }
};

export const clearCart = async (sessionId) => {
  try {
    const cartDoc = doc(db, "carts", sessionId);
    await updateDoc(cartDoc, {
      items: [],
      updatedAt: Timestamp.now(),
    });
    return { success: true };
  } catch (error) {
    console.error("Error clearing cart:", error);
    return { success: false, error: error.message };
  }
};
