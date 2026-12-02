import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "../components/dressify/ProductCard";
import {
  fetchInventory,
  fetchProductTypes,
} from "../helpers/firebase/inventoryService";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const [inv, types] = await Promise.all([
        fetchInventory({ limit: 15 }),
        fetchProductTypes(),
      ]);
      if (!mounted) return;
      setProducts(inv.data || []);
      setProductTypes((types.data || []).slice(0, 10));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="df-section">
      <div className="df-container">
        <div className="df-intro">
          <h1>New season essentials</h1>
          <p>
            Clean fits, everyday staples, and fresh drops — curated for Dressify.
          </p>
        </div>

        {productTypes.length > 0 ? (
          <nav className="df-cats" aria-label="Product types">
            <Link href="/shop">All</Link>
            {productTypes.map((t) => (
              <Link
                key={t.value}
                href={`/shop?type=${encodeURIComponent(t.value)}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        ) : (
          <div style={{ height: "1.5rem" }} />
        )}

        <div className="df-section-head">
          <h2>New in</h2>
          <Link href="/shop">View all</Link>
        </div>

        {loading ? (
          <div className="df-grid df-skeleton-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="df-skel" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="df-empty">
            <div className="df-empty-box">
              <h3>Coming soon</h3>
              <p>
                Products will appear here once they are marked “Show on website”
                in your POS.
              </p>
              <Link href="/shop" className="df-btn">
                Browse shop
              </Link>
            </div>
          </div>
        ) : (
          <div className="df-grid">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
