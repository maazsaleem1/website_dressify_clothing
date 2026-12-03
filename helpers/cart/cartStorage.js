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

export function getCart() {
  return { success: true, data: readLocalCart() };
}

export function addToCart(product, size, quantity = 1) {
  try {
    const items = mergeAddToCart(readLocalCart(), product, size, quantity);
    writeLocalCart(items);
    return { success: true, data: items };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function updateCartItem(itemId, newQuantity) {
  try {
    const items = readLocalCart().map((item) =>
      item.id === itemId
        ? { ...item, quantity: newQuantity, updatedAt: Date.now() }
        : item
    );
    writeLocalCart(items);
    return { success: true, data: items };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function removeFromCart(itemId) {
  try {
    const items = readLocalCart().filter((item) => item.id !== itemId);
    writeLocalCart(items);
    return { success: true, data: items };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function clearCart() {
  try {
    writeLocalCart([]);
    return { success: true, data: [] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
