import { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import CartContext from "../../helpers/cart";
import { createOrder } from "../../helpers/firebase/orderService";
import { sendOrderConfirmationEmail } from "../../helpers/firebase/emailService";
import {
  PAKISTAN_COUNTRY,
  PAKISTAN_STATES,
  getCitiesForState,
} from "../../helpers/pakistanLocations";
import { formatPrice, productImage } from "../../components/dressify/format";

const SHIPPING = 249;

export default function CheckoutPage() {
  const router = useRouter();
  const cart = useContext(CartContext);
  const items = cart?.state || [];
  const cartTotal = cart?.cartTotal || 0;
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const cities = useMemo(() => getCitiesForState(state), [state]);

  useEffect(() => {
    setCity("");
  }, [state]);

  const grandTotal = cartTotal + SHIPPING;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!items.length) {
      toast.error("Your cart is empty");
      return;
    }

    const form = new FormData(e.currentTarget);
    const firstName = String(form.get("firstName") || "").trim();
    const lastName = String(form.get("lastName") || "").trim();
    const email = String(form.get("email") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const address = String(form.get("address") || "").trim();
    const pincode = String(form.get("pincode") || "").trim();
    const notes = String(form.get("notes") || "").trim();

    if (!firstName || !email || !phone || !address || !state || !city) {
      toast.error("Please fill all required fields");
      return;
    }

    setSubmitting(true);
    try {
      const fullAddress = [
        address,
        city,
        state,
        pincode ? `Postal Code: ${pincode}` : null,
        PAKISTAN_COUNTRY,
      ]
        .filter(Boolean)
        .join(", ");

      const customerInfo = {
        name: `${firstName} ${lastName}`.trim(),
        email,
        phone,
        address: fullAddress,
        shipping: {
          country: PAKISTAN_COUNTRY,
          state,
          city,
          postalCode: pincode,
          fullAddress: address,
        },
        notes,
      };

      const paymentInfo = {
        method: payment === "easypaisa" ? "EasyPaisa" : "Cash on Delivery",
        status: "Pending",
      };

      const orderItems = cart.getOrderItems
        ? cart.getOrderItems()
        : items;
      const costs = { shipping: SHIPPING, tax: 0, total: grandTotal };

      const result = await createOrder(
        orderItems,
        customerInfo,
        paymentInfo,
        costs
      );

      if (!result.success) {
        toast.error(result.error || "Failed to place order");
        return;
      }

      try {
        const emailResult = await sendOrderConfirmationEmail(
          result.data,
          orderItems,
          costs,
          customerInfo
        );
        if (!emailResult?.success) {
          console.warn("Order email failed:", emailResult?.error);
          toast.info("Order placed — confirmation email could not be sent");
        }
      } catch (err) {
        console.warn("Order email failed:", err);
        toast.info("Order placed — confirmation email could not be sent");
      }

      await cart.clearCart();
      toast.success("Order placed successfully");
      router.push({
        pathname: "/order-success",
        query: {
          orderNumber: result.data.orderNumber || "",
          orderId: result.data.id || "",
        },
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Checkout failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart?.loading) {
    return (
      <div className="df-container df-loading">
        <p>Loading…</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="df-container df-empty">
        <p>Your cart is empty.</p>
        <Link href="/shop" className="df-btn" style={{ marginTop: "1rem" }}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="df-container">
      <div className="df-page-title">
        <h1>Checkout</h1>
        <p>Cash on Delivery or EasyPaisa</p>
      </div>

      <form className="df-checkout" onSubmit={onSubmit}>
        <div className="df-panel">
          <h2>Shipping</h2>
          <div className="df-form">
            <div className="df-form-grid">
              <div className="df-field">
                <label htmlFor="firstName">First name</label>
                <input id="firstName" name="firstName" required />
              </div>
              <div className="df-field">
                <label htmlFor="lastName">Last name</label>
                <input id="lastName" name="lastName" />
              </div>
            </div>
            <div className="df-form-grid">
              <div className="df-field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required />
              </div>
              <div className="df-field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" name="phone" required />
              </div>
            </div>
            <div className="df-field">
              <label htmlFor="address">Address</label>
              <textarea id="address" name="address" rows={3} required />
            </div>
            <div className="df-form-grid">
              <div className="df-field">
                <label htmlFor="state">Province</label>
                <select
                  id="state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                >
                  <option value="">Select</option>
                  {PAKISTAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="df-field">
                <label htmlFor="city">City</label>
                <select
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                >
                  <option value="">Select</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="df-field">
              <label htmlFor="pincode">Postal code</label>
              <input id="pincode" name="pincode" />
            </div>
            <div className="df-field">
              <label htmlFor="notes">Order notes</label>
              <textarea id="notes" name="notes" rows={2} />
            </div>

            <p className="df-option-label">Payment</p>
            <div className="df-pay">
              <label className={payment === "cod" ? "is-active" : undefined}>
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "cod"}
                  onChange={() => setPayment("cod")}
                />
                Cash on Delivery
              </label>
              <label
                className={payment === "easypaisa" ? "is-active" : undefined}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={payment === "easypaisa"}
                  onChange={() => setPayment("easypaisa")}
                />
                EasyPaisa
              </label>
            </div>
          </div>
        </div>

        <div className="df-panel df-checkout-summary">
          <h2>Order summary</h2>
          <ul className="df-summary-items">
            {items.map((item) => (
              <li
                key={item.cartItemId || item.id}
                className="df-summary-item"
              >
                <img
                  src={productImage(item)}
                  alt={item.title || item.productName || "Product"}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "/assets/images/product-placeholder.svg";
                  }}
                />
                <div className="df-summary-item-meta">
                  <strong>{item.title || item.productName}</strong>
                  <span>
                    Size {item.size || "One Size"}
                    {item.color ? ` · ${item.color}` : ""} · Qty{" "}
                    {item.qty || item.quantity}
                  </span>
                  <span className="df-summary-item-price">
                    {formatPrice(
                      (item.unitPrice || 0) * (item.qty || item.quantity || 0)
                    )}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="df-summary df-summary-checkout">
            <div className="df-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="df-summary-row">
              <span>Shipping</span>
              <span>{formatPrice(SHIPPING)}</span>
            </div>
            <div className="df-summary-row total">
              <span>Total</span>
              <span>{formatPrice(grandTotal)}</span>
            </div>
          </div>
          <button
            type="submit"
            className="df-btn df-btn-bag"
            disabled={submitting}
          >
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </div>
      </form>
    </div>
  );
}
