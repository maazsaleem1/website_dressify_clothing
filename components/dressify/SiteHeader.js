import { useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import CartContext from "../../helpers/cart";

export default function SiteHeader() {
  const router = useRouter();
  const cart = useContext(CartContext);
  const count = (cart?.state || []).reduce(
    (sum, item) => sum + (item.qty || item.quantity || 0),
    0
  );
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const onPulse = () => {
      setPulse(true);
      window.setTimeout(() => setPulse(false), 600);
    };
    window.addEventListener("dressify:cart-pulse", onPulse);
    return () => window.removeEventListener("dressify:cart-pulse", onPulse);
  }, []);

  const shopActive = router.pathname.startsWith("/shop");
  const contactActive = router.pathname.startsWith("/contact");
  const cartActive = router.pathname.startsWith("/cart");

  return (
    <>
      <div className="df-topbar">
        Free shipping on orders over <strong>Rs. 2,999</strong> · COD & EasyPaisa
      </div>
      <header className="df-header">
        <div className="df-container df-header-inner">
          <button
            type="button"
            className="df-menu-btn"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav className="df-nav df-nav-left">
            <Link href="/shop" className={shopActive ? "is-active" : undefined}>
              Shop
            </Link>
            <Link
              href="/contact"
              className={contactActive ? "is-active" : undefined}
            >
              Contact
            </Link>
          </nav>

          <Link href="/" className="df-logo" onClick={() => setOpen(false)}>
            Dressi<span>fy</span>
          </Link>

          <nav className="df-nav df-nav-right">
            <Link href="/shop">Search</Link>
            <Link
              href="/cart"
              className={`df-cart-link ${cartActive ? "is-active" : ""} ${
                pulse ? "is-pulse" : ""
              }`}
            >
              Bag
              {count > 0 ? (
                <span className={`df-cart-count ${pulse ? "is-pulse" : ""}`}>
                  {count}
                </span>
              ) : null}
            </Link>
          </nav>

          <nav className={`df-nav df-nav-mobile ${open ? "is-open" : ""}`}>
            <Link href="/shop" onClick={() => setOpen(false)}>
              Shop
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)}>
              Contact
            </Link>
            <Link href="/cart" onClick={() => setOpen(false)}>
              Bag {count > 0 ? `(${count})` : ""}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
