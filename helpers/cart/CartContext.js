import React, { useState, useEffect } from "react";
import Context from "./index";
import { toast } from "react-toastify";
import {
  getCart,
  addToCart as addToCartService,
  updateCartItem,
  removeFromCart as removeFromCartService,
  clearCart as clearCartService,
} from "../firebase/cartService";
import { getDefaultSize, getUnitPrice } from "../firebase/mapProduct";

const mapFirestoreItemToUi = (item) => {
  const unitPrice = parseFloat(item.unitPrice || 0);
  const qty = parseInt(item.quantity || 0, 10);
  const imageUrl = item.imageUrl || "/assets/images/product-placeholder.svg";

  return {
    id: item.inventoryId,
    cartItemId: item.id,
    inventoryId: item.inventoryId,
    title: item.productName,
    productName: item.productName,
    sku: item.sku || "",
    size: item.size,
    color: item.color || "",
    qty,
    quantity: qty,
    price: unitPrice,
    discount: 0,
    unitPrice,
    total: unitPrice * qty,
    stock: 99,
    imageUrl,
    images: [{ src: imageUrl, alt: item.productName, id: 1, image_id: 1 }],
  };
};

const CartProvider = (props) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState("InStock");
  const [loading, setLoading] = useState(true);

  const getSessionId = () => {
    if (typeof window === "undefined") return null;
    let sessionId = localStorage.getItem("cartSessionId");
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      localStorage.setItem("cartSessionId", sessionId);
    }
    return sessionId;
  };

  const loadCart = async () => {
    try {
      const sessionId = getSessionId();
      if (!sessionId) return;
      const result = await getCart(sessionId);
      if (result.success) {
        const mapped = (result.data || []).map(mapFirestoreItemToUi);
        setCartItems(mapped);
        setCartTotal(mapped.reduce((a, b) => a + b.total, 0));
      }
    } catch (err) {
      console.error("Error loading cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const addToCart = async (item, qty = 1, size) => {
    try {
      const sessionId = getSessionId();
      const selectedSize = size || item.selectedSize || getDefaultSize(item);
      const result = await addToCartService(
        sessionId,
        item,
        selectedSize,
        qty || 1
      );

      if (result.success) {
        toast.success("Product Added Successfully !");
        await loadCart();
        return { success: true };
      }

      toast.error(result.error || "Failed to add to cart");
      return { success: false, error: result.error };
    } catch (err) {
      console.error(err);
      toast.error("Failed to add to cart");
      return { success: false, error: err.message };
    }
  };

  const removeFromCart = async (item) => {
    try {
      const sessionId = getSessionId();
      const itemId = item.cartItemId || item.id;
      const result = await removeFromCartService(sessionId, itemId);
      if (result.success) {
        toast.error("Product Removed Successfully !");
        await loadCart();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove from cart");
    }
  };

  const minusQty = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
      setStock("InStock");
    }
  };

  const plusQty = (item) => {
    if (!item || item.stock >= quantity) {
      setQuantity(quantity + 1);
    } else {
      setStock("Out of Stock !");
    }
  };

  const updateQty = async (item, newQuantity) => {
    if (newQuantity < 1) {
      toast.error("Enter Valid Quantity !");
      return;
    }

    try {
      const sessionId = getSessionId();
      const itemId = item.cartItemId;
      if (!itemId) {
        // fallback: treat as add
        await addToCart(item, newQuantity, item.size);
        return;
      }

      const result = await updateCartItem(sessionId, itemId, newQuantity);
      if (result.success) {
        toast.info("Product Quantity Updated !");
        await loadCart();
      } else {
        toast.error(result.error || "Failed to update quantity");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update quantity");
    }
  };

  const clearCart = async () => {
    try {
      const sessionId = getSessionId();
      const result = await clearCartService(sessionId);
      if (result.success) {
        setCartItems([]);
        setCartTotal(0);
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getOrderItems = () =>
    cartItems.map((item) => ({
      ...item,
      unitPrice: item.unitPrice || getUnitPrice(item),
      quantity: item.qty || item.quantity,
      color: item.color || item.selectedColor || "",
    }));

  return (
    <Context.Provider
      value={{
        ...props,
        state: cartItems,
        cartTotal,
        setQuantity,
        quantity,
        stock,
        loading,
        addToCart,
        removeFromCart,
        plusQty,
        minusQty,
        updateQty,
        clearCart,
        reloadCart: loadCart,
        getSessionId,
        getOrderItems,
      }}
    >
      {props.children}
    </Context.Provider>
  );
};

export default CartProvider;
