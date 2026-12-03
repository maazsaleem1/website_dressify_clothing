import Head from "next/head";
import Link from "next/link";

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>About Dressify Mens Clothing</title>
        <meta
          name="description"
          content="Dressify Mens Clothing is a men's fashion brand in Pakistan. Contemporary streetwear, pants, and tees — not women's ethnic wear. COD and EasyPaisa nationwide."
        />
        <meta property="og:title" content="About Dressify Mens Clothing" />
        <link rel="canonical" href="https://dressifyclothing.com/about" />
      </Head>

      <div className="df-container df-about">
        <header className="df-page-title">
          <p className="df-eyebrow">About</p>
          <h1>Dressify Mens Clothing</h1>
          <p>
            A contemporary men&apos;s fashion storefront in Pakistan — built for
            everyday streetwear, not ethnic or women&apos;s wear.
          </p>
        </header>

        <div className="df-about-grid">
          <article className="df-panel df-about-copy">
            <h2>Who we are</h2>
            <p>
              <strong>Dressify Mens Clothing</strong> (also known as Dressify)
              designs and sells men&apos;s clothing online across Pakistan. Our
              focus is relaxed, heavyweight essentials — baggy trousers, tees,
              and casual pieces with clean, modern cuts.
            </p>
            <p>
              We are a <strong>men&apos;s clothing</strong> brand. We do not sell
              sarees, maxis, or women&apos;s ethnic wear. If you are looking for
              menswear with Cash on Delivery and EasyPaisa, you are in the right
              place.
            </p>

            <h2>What we sell</h2>
            <ul>
              <li>Men&apos;s pants and baggy trousers</li>
              <li>Men&apos;s t-shirts and casual tops</li>
              <li>New arrival drops for everyday wear</li>
            </ul>

            <h2>Shopping in Pakistan</h2>
            <p>
              Orders ship nationwide. Payment options include{" "}
              <strong>Cash on Delivery</strong> and <strong>EasyPaisa</strong>.
              Free shipping applies on orders over Rs. 2,999.
            </p>

            <div className="df-about-ctas">
              <Link href="/shop" className="df-btn df-btn-pill">
                Shop menswear
              </Link>
              <Link href="/contact" className="df-btn df-btn-pill df-btn-outline">
                Contact us
              </Link>
            </div>
          </article>

          <aside className="df-panel df-about-facts">
            <h2>At a glance</h2>
            <dl>
              <div>
                <dt>Brand</dt>
                <dd>Dressify Mens Clothing</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>Men&apos;s clothing / streetwear</dd>
              </div>
              <div>
                <dt>Country</dt>
                <dd>Pakistan</dd>
              </div>
              <div>
                <dt>Website</dt>
                <dd>
                  <a href="https://dressifyclothing.com">
                    dressifyclothing.com
                  </a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href="tel:+923343092263">+92 334 3092263</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:support@dressify.com">support@dressify.com</a>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </>
  );
}
