import { useContext } from "react";
import Link from "next/link";
import CartContext from "../../helpers/cart";
import { formatPrice, productImage } from "../../components/dressify/format";

export default function CartPage() {
  const cart = useContext(CartContext);
  const items = cart?.state || [];
  const total = cart?.cartTotal || 0;

  if (cart?.loading) {
    return (
      <div className="df-container df-loading">
        <p>Loading cart…</p>
      </div>
    );
  }

  return (
    <section className="df-cart-page">
      <div className="df-container">
        <header className="df-cart-head">
          <div>
            <h1>Shopping bag</h1>
            <p>
              {items.length} item{items.length === 1 ? "" : "s"}
            </p>
          </div>
          {items.length > 0 ? (
            <Link href="/shop" className="df-cart-continue">
              Continue shopping
            </Link>
          ) : null}
        </header>

        {items.length === 0 ? (
          <div className="df-empty">
            <div className="df-empty-box">
              <h3>Your bag is empty</h3>
              <p>Browse the shop and add pieces you like.</p>
              <Link href="/shop" className="df-btn">
                Continue shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="df-cart-layout">
            <div className="df-cart-panel">
              <div className="df-cart-panel-head">
                <span>Product</span>
                <span className="df-hide-sm">Price</span>
                <span>Qty</span>
                <span>Total</span>
              </div>

              <ul className="df-cart-list">
                {items.map((item) => {
                  const qty = item.qty || item.quantity || 1;
                  const unit = item.unitPrice || item.price || 0;
                  const lineTotal = unit * qty;
                  return (
                    <li
                      key={item.cartItemId || `${item.id}-${item.size}`}
                      className="df-cart-row"
                    >
                      <div className="df-cart-item">
                        <Link
                          href={`/product/${item.id}`}
                          className="df-cart-thumb"
                        >
                          <img
                            src={productImage(item, 160)}
                            alt={item.title || item.productName || "Product"}
                            width={160}
                            height={213}
                            loading="lazy"
                            decoding="async"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "/assets/images/product-placeholder.svg";
                            }}
                          />
                        </Link>
                        <div className="df-cart-meta">
                          <Link href={`/product/${item.id}`}>
                            <strong>
                              {item.title || item.productName}
                            </strong>
                          </Link>
                          <span>Size: {item.size || "One Size"}</span>
                          {item.color ? (
                            <span>Colour: {item.color}</span>
                          ) : null}
                          <button
                            type="button"
                            className="df-link-btn"
                            onClick={() => cart.removeFromCart(item)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="df-cart-price df-hide-sm">
                        {formatPrice(unit)}
                      </div>

                      <div className="df-cart-qty">
                        <div className="df-qty">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              cart.updateQty(item, Math.max(1, qty - 1))
                            }
                          >
                            −
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => cart.updateQty(item, qty + 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="df-cart-line">
                        {formatPrice(lineTotal)}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <aside className="df-cart-summary">
              <h2>Order summary</h2>
              <div className="df-summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="df-summary-row">
                <span>Shipping</span>
                <span className="df-muted">Calculated at checkout</span>
              </div>
              <div className="df-summary-row total">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
              <p className="df-cart-note">
                Free shipping on orders over Rs. 2,999. Cash on Delivery only.
                available.
              </p>
              <Link href="/checkout" className="df-btn df-btn-bag">
                Checkout
              </Link>
              <Link href="/shop" className="df-btn df-btn-outline df-cart-secondary">
                Keep shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
