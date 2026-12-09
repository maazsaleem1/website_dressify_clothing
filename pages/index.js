import Head from "next/head";
import Link from "next/link";
import ProductCard from "../components/dressify/ProductCard";
import { productImage } from "../components/dressify/format";
import { fetchInventory } from "../helpers/inventoryService";

export default function HomePage({
  newArrivals = [],
  featured = [],
  heroSrc = "",
  teaserSrc = "",
}) {
  return (
    <>
      <Head>
        <title>Dressify – Men&apos;s Streetwear in Pakistan | Cash on Delivery</title>
        <meta
          name="description"
          content="Dressify Mens Clothing — contemporary men's streetwear in Pakistan. Pants, tees, and everyday essentials with Cash on Delivery."
        />
        <meta
          property="og:title"
          content="Dressify – Men's Streetwear in Pakistan | Cash on Delivery"
        />
        {heroSrc ? (
          <link rel="preload" as="image" href={heroSrc} fetchPriority="high" />
        ) : null}
      </Head>

      <section className="df-hero">
        <div className="df-container df-hero-grid">
          <div className="df-hero-copy df-fade-up">
            <span className="df-eyebrow">New season · Pakistan</span>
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
                  width={720}
                  height={960}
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
          {newArrivals.length === 0 ? (
            <div className="df-empty">
              <div className="df-empty-box">
                <h3>Coming soon</h3>
                <p>New pieces are on the way. Check back soon.</p>
              </div>
            </div>
          ) : (
            <div className="df-grid">
              {newArrivals.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 2} />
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
                width={640}
                height={480}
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
            <span className="df-eyebrow">Shop by category</span>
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
              <span className="df-eyebrow">Our picks</span>
              <h2>Featured Pieces</h2>
            </div>
            <Link href="/shop">View all</Link>
          </div>
          <div className="df-grid">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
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

/** Build-time + ISR — first visit gets HTML with products (no empty wait). */
export async function getStaticProps() {
  try {
    const [fresh, all] = await Promise.all([
      fetchInventory({ newArrival: true, limit: 4 }),
      fetchInventory({ limit: 4 }),
    ]);
    const arrivals = fresh.data || [];
    const feature = all.data || [];
    const newArrivals =
      arrivals.length > 0 ? arrivals.slice(0, 4) : feature.slice(0, 4);
    const featured = feature.slice(0, 4);
    const heroProduct = newArrivals[0] || featured[0] || null;
    const teaserProduct = featured[1] || featured[0] || newArrivals[0] || null;

    return {
      props: {
        newArrivals,
        featured,
        heroSrc: heroProduct ? productImage(heroProduct, 720) : "",
        teaserSrc: teaserProduct ? productImage(teaserProduct, 640) : "",
      },
      revalidate: 120,
    };
  } catch (err) {
    console.error("Home getStaticProps:", err);
    return {
      props: {
        newArrivals: [],
        featured: [],
        heroSrc: "",
        teaserSrc: "",
      },
      revalidate: 60,
    };
  }
}
