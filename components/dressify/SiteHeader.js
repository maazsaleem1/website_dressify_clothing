import { useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import CartContext from "../../helpers/cart";
import { fetchWebsiteMenu } from "../../helpers/inventoryService";
import MenuDrawer from "./MenuDrawer";

export default function SiteHeader() {
  const router = useRouter();
  const cart = useContext(CartContext);
  const count = (cart?.state || []).reduce(
    (sum, item) => sum + (item.qty || item.quantity || 0),
    0
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menu, setMenu] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const onPulse = () => {
      setPulse(true);
      window.setTimeout(() => setPulse(false), 600);
    };
    window.addEventListener("dressify:cart-pulse", onPulse);
    return () => window.removeEventListener("dressify:cart-pulse", onPulse);
  }, []);

  // Load menu only when drawer opens — don't block first paint
  useEffect(() => {
    if (!drawerOpen || menuLoaded) return;
    let mounted = true;
    (async () => {
      setMenuLoading(true);
      const res = await fetchWebsiteMenu();
      if (!mounted) return;
      setMenu(res.data || []);
      setMenuLoaded(true);
      setMenuLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [drawerOpen, menuLoaded]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const handleMenuSelect = useCallback(
    (node) => {
      if (!node) return;
      if (node.special === "newArrival" || node.slug === "new-arrival") {
        router.push("/shop?newArrival=1");
        return;
      }
      if (node.slug) {
        router.push(
          `/shop?categorySlug=${encodeURIComponent(String(node.slug))}`
        );
        return;
      }
      router.push("/shop");
    },
    [router]
  );

  const shopActive = router.pathname.startsWith("/shop");
  const contactActive = router.pathname.startsWith("/contact");
  const aboutActive = router.pathname.startsWith("/about");
  const cartActive = router.pathname.startsWith("/cart");

  return (
    <>
      <div className="df-topbar">
        Free shipping on orders over <strong>Rs. 2,999</strong> · Cash on Delivery
      </div>
      <header className="df-header">
        <div className="df-container df-header-inner df-header-v2">
          <Link href="/" className="df-logo df-logo-left">
            Dressify
          </Link>

          <nav className="df-nav df-nav-center" aria-label="Primary">
            <Link href="/shop" className={shopActive ? "is-active" : undefined}>
              Shop
            </Link>
            <Link href="/shop?newArrival=1">New Arrival</Link>
            <Link
              href="/about"
              className={aboutActive ? "is-active" : undefined}
            >
              About
            </Link>
            <Link
              href="/contact"
              className={contactActive ? "is-active" : undefined}
            >
              Contact
            </Link>
          </nav>

          <div className="df-header-actions">
            <Link
              href="/shop?focus=search"
              className="df-icon-btn"
              aria-label="Search"
            >
              <span className="material-symbols-outlined" aria-hidden>
                search
              </span>
            </Link>
            <Link
              href="/cart"
              className={`df-icon-btn df-cart-link ${
                cartActive ? "is-active" : ""
              } ${pulse ? "is-pulse" : ""}`}
              aria-label={
                count > 0 ? `Shopping bag, ${count} items` : "Shopping bag"
              }
            >
              <span className="material-symbols-outlined" aria-hidden>
                shopping_bag
              </span>
              {count > 0 ? (
                <span className={`df-cart-count ${pulse ? "is-pulse" : ""}`}>
                  {count}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              className="df-icon-btn"
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
            >
              <span className="material-symbols-outlined" aria-hidden>
                menu
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        categories={menu}
        loading={menuLoading}
        onSelect={handleMenuSelect}
      />
    </>
  );
}
