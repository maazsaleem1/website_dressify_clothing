import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "../components/dressify/ProductCard";
import { productImage } from "../components/dressify/format";
import { fetchInventory } from "../helpers/firebase/inventoryService";

export default function HomePage() {
  const [newArrivals, setNewArrivals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [heroSrc, setHeroSrc] = useState("");
  const [teaserSrc, setTeaserSrc] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const [fresh, all] = await Promise.all([
        fetchInventory({ newArrival: true, limit: 8 }),
        fetchInventory({ limit: 8 }),
      ]);
      if (!mounted) return;
      const arrivals = fresh.data || [];
      const feature = all.data || [];
      setNewArrivals(arrivals.length ? arrivals.slice(0, 4) : feature.slice(0, 4));
      setFeatured(feature.slice(0, 4));
      const heroProduct = arrivals[0] || feature[0];
      const teaserProduct = feature[1] || feature[0] || arrivals[0];
      setHeroSrc(heroProduct ? productImage(heroProduct, 900) : "");
      setTeaserSrc(teaserProduct ? productImage(teaserProduct, 800) : "");
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <>
      <section className="df-hero">
        <div className="df-container df-hero-grid">
          <div className="df-hero-copy df-fade-up">
            <span className="df-eyebrow">Drop 01 / Pakistan</span>
            <h1>Dressify</h1>
            <p>
              Contemporary menswear built in heavyweight combed cotton and
              relaxed architectural cuts.
            </p>
            <div className="df-hero-ctas">
              <Link href="/shop?newArrival=1" className="df-btn df-btn-pill">
                Shop New Arrivals
              </Link>
              <Link href="/shop" className="df-btn df-btn-pill df-btn-outline">
                Explore Mens
              </Link>
            </div>
          </div>
          <div className="df-hero-visual">
            <div className="df-hero-glow" aria-hidden />
            <div className="df-hero-frame df-hero-float">
              {heroSrc ? (
                <img
                  src={heroSrc}
                  alt="Dressify look"
                  width={900}
                  height={1200}
                  fetchPriority="high"
                  decoding="async"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "/assets/images/product-placeholder.svg";
                  }}
                />
              ) : (
                <div
                  className="df-skel"
                  style={{ width: "100%", height: "100%" }}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="df-home-section" id="new-arrivals">
        <div className="df-container">
          <div className="df-section-head">
            <div>
              <span className="df-eyebrow">Just landed</span>
              <h2>New Arrival</h2>
            </div>
            <Link href="/shop?newArrival=1">View all</Link>
          </div>
          {loading ? (
            <div className="df-grid df-skeleton-grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="df-skel" />
              ))}
            </div>
          ) : newArrivals.length === 0 ? (
            <div className="df-empty">
              <div className="df-empty-box">
                <h3>Coming soon</h3>
                <p>Mark products as New Arrival in POS to show them here.</p>
              </div>
            </div>
          ) : (
            <div className="df-grid">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="df-teaser">
        <div className="df-container df-teaser-split">
          <div className="df-teaser-media">
            {teaserSrc ? (
              <img
                src={teaserSrc}
                alt="Menswear essentials"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "/assets/images/product-placeholder.svg";
                }}
              />
            ) : (
              <div className="df-skel" style={{ aspectRatio: "4/3" }} />
            )}
          </div>
          <div className="df-teaser-copy">
            <span className="df-eyebrow">Category tree</span>
            <h2>Menswear Essentials</h2>
            <p>
              From dropshoulder tees to relaxed trousers — browse the full menu
              tree and shop by category.
            </p>
            <Link href="/shop" className="df-btn df-btn-pill">
              Browse Mens Categories
            </Link>
          </div>
        </div>
      </section>

      <section className="df-home-section" id="featured">
        <div className="df-container">
          <div className="df-section-head">
            <div>
              <span className="df-eyebrow">Selected</span>
              <h2>Featured Pieces</h2>
            </div>
            <Link href="/shop">View all</Link>
          </div>
          {loading ? (
            <div className="df-grid df-skeleton-grid">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="df-skel" />
              ))}
            </div>
          ) : (
            <div className="df-grid">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="df-trust">
        <div className="df-container df-trust-grid">
          <div className="df-trust-item">
            <span className="material-symbols-outlined" aria-hidden>
              payments
            </span>
            <div>
              <strong>Cash on Delivery</strong>
              <p>Pay when your order arrives</p>
            </div>
          </div>
          <div className="df-trust-item">
            <span className="material-symbols-outlined" aria-hidden>
              local_shipping
            </span>
            <div>
              <strong>Free Shipping</strong>
              <p>On orders over Rs. 2,999</p>
            </div>
          </div>
          <div className="df-trust-item">
            <span className="material-symbols-outlined" aria-hidden>
              package_2
            </span>
            <div>
              <strong>Nationwide Delivery</strong>
              <p>Orders ship across Pakistan</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
