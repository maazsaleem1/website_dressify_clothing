import React, { useState, useEffect } from "react";
import Context from "./index";
import { toast } from "react-toastify";
import {
  getCart,
  addToCart as addToCartService,
  updateCartItem,
  removeFromCart as removeFromCartService,
  clearCart as clearCartService,
  readLocalCart,
} from "./cartStorage";
import { getDefaultSize, getUnitPrice } from "../productUtils";

const mapCartItemToUi = (item) => {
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

const applyItems = (items, setCartItems, setCartTotal) => {
  const mapped = (items || []).map(mapCartItemToUi);
  setCartItems(mapped);
  setCartTotal(mapped.reduce((a, b) => a + b.total, 0));
  return mapped;
};

const CartProvider = (props) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [stock, setStock] = useState("InStock");
  const [loading, setLoading] = useState(true);

  const loadCart = () => {
    try {
      const result = getCart();
      applyItems(result.data || [], setCartItems, setCartTotal);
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
      const selectedSize = size || item.selectedSize || getDefaultSize(item);
      const result = addToCartService(item, selectedSize, qty || 1);

      if (result.success) {
        applyItems(result.data || readLocalCart(), setCartItems, setCartTotal);
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("dressify:added-to-bag", {
              detail: {
                title: item.productName || item.title || "Item",
                productName: item.productName || item.title || "Item",
                imageUrl: item.imageUrl || item.images?.[0]?.src || "",
                size: selectedSize,
                color: item.selectedColor || item.color || "",
                qty: qty || 1,
              },
            })
          );
          window.dispatchEvent(new CustomEvent("dressify:cart-pulse"));
        }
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
      const itemId = item.cartItemId || item.id;
      const result = removeFromCartService(itemId);
      if (result.success) {
        applyItems(result.data || readLocalCart(), setCartItems, setCartTotal);
        toast.error("Product Removed Successfully !");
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
      const itemId = item.cartItemId;
      if (!itemId) {
        await addToCart(item, newQuantity, item.size);
        return;
      }

      const result = updateCartItem(itemId, newQuantity);
      if (result.success) {
        applyItems(result.data || readLocalCart(), setCartItems, setCartTotal);
        toast.info("Product Quantity Updated !");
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
      const result = clearCartService();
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
        getOrderItems,
      }}
    >
      {props.children}
    </Context.Provider>
  );
};

export default CartProvider;
