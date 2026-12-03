import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "../../firebase/config";

const LOCAL_CART_KEY = "dressify_cart_items_v1";

export function readLocalCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalCart(items) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items || []));
  } catch {
    /* ignore quota */
  }
}

function buildCartItem(product, size, quantity) {
  const color = product.selectedColor || product.color || "";
  let imageUrl = product.imageUrl || "";
  if ((!imageUrl || !imageUrl.trim()) && product.images?.[0]?.src) {
    imageUrl = product.images[0].src;
  }

  const unitPrice =
    product.onlinePrice ||
    product.priceAfter ||
    product.unitPrice ||
    (product.price || 0) -
      ((product.price || 0) * (product.discount || 0)) / 100;

  return {
    id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    inventoryId: product.id,
    productName: product.productName || product.title || "Unnamed Product",
    sku: product.sku || "",
    size,
    color,
    quantity,
    unitPrice: Number(unitPrice) || 0,
    imageUrl,
    addedAt: Date.now(),
  };
}

/** Pure merge — no network. Returns next items array. */
export function mergeAddToCart(items, product, size, quantity = 1) {
  const color = product.selectedColor || product.color || "";
  const next = Array.isArray(items) ? [...items] : [];
  const existingIndex = next.findIndex(
    (item) =>
      item.inventoryId === product.id &&
      item.size === size &&
      (item.color || "") === color
  );

  if (existingIndex >= 0) {
    next[existingIndex] = {
      ...next[existingIndex],
      quantity: (next[existingIndex].quantity || 0) + quantity,
    };
  } else {
    next.push(buildCartItem(product, size, quantity));
  }
  return next;
}

async function persistCart(sessionId, items, createdAt) {
  const cartDoc = doc(db, "carts", sessionId);
  await setDoc(
    cartDoc,
    {
      sessionId,
      items,
      createdAt: createdAt || Timestamp.now(),
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  );
}

export const getCart = async (sessionId) => {
  const local = readLocalCart();
  if (local.length) {
    return { success: true, data: local, source: "local" };
  }

  try {
    const cartDoc = doc(db, "carts", sessionId);
    const cartSnapshot = await getDoc(cartDoc);

    if (cartSnapshot.exists()) {
      const items = cartSnapshot.data().items || [];
      writeLocalCart(items);
      return { success: true, data: items, source: "remote" };
    }

    await setDoc(cartDoc, {
      sessionId,
      items: [],
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    writeLocalCart([]);
    return { success: true, data: [], source: "remote" };
  } catch (error) {
    console.error("Error getting cart:", error);
    return { success: false, error: error.message, data: local };
  }
};

export const addToCart = async (sessionId, product, size, quantity = 1) => {
  try {
    const current = readLocalCart();
    const items = mergeAddToCart(current, product, size, quantity);
    writeLocalCart(items);

    // Background sync — do not block UI
    persistCart(sessionId, items).catch((err) =>
      console.error("Cart sync failed:", err)
    );

    return { success: true, data: items };
  } catch (error) {
    console.error("Error adding to cart:", error);
    return { success: false, error: error.message };
  }
};

export const updateCartItem = async (sessionId, itemId, newQuantity) => {
  try {
    const items = readLocalCart().map((item) =>
      item.id === itemId
        ? { ...item, quantity: newQuantity, updatedAt: Date.now() }
        : item
    );
    writeLocalCart(items);
    persistCart(sessionId, items).catch((err) =>
      console.error("Cart sync failed:", err)
    );
    return { success: true, data: items };
  } catch (error) {
    console.error("Error updating cart item:", error);
    return { success: false, error: error.message };
  }
};

export const removeFromCart = async (sessionId, itemId) => {
  try {
    const items = readLocalCart().filter((item) => item.id !== itemId);
    writeLocalCart(items);
    persistCart(sessionId, items).catch((err) =>
      console.error("Cart sync failed:", err)
    );
    return { success: true, data: items };
  } catch (error) {
    console.error("Error removing from cart:", error);
    return { success: false, error: error.message };
  }
};

export const clearCart = async (sessionId) => {
  try {
    writeLocalCart([]);
    const cartDoc = doc(db, "carts", sessionId);
    updateDoc(cartDoc, {
      items: [],
      updatedAt: Timestamp.now(),
    }).catch(async () => {
      try {
        await setDoc(
          cartDoc,
          { sessionId, items: [], updatedAt: Timestamp.now() },
          { merge: true }
        );
      } catch (err) {
        console.error("Cart clear sync failed:", err);
      }
    });
    return { success: true, data: [] };
  } catch (error) {
    console.error("Error clearing cart:", error);
    return { success: false, error: error.message };
  }
};
