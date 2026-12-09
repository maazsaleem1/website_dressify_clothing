import Head from "next/head";
import { whatsAppUrl } from "../../helpers/whatsapp";

export default function ContactPage() {
  const waHref = whatsAppUrl(
    "Hi Dressify, I have a question about sizing / an order."
  );

  return (
    <div className="df-container" style={{ paddingBottom: "3.5rem" }}>
      <Head>
        <title>Contact | Dressify Mens Clothing</title>
        <meta
          name="description"
          content="Contact Dressify Mens Clothing — sizing, orders, and support. WhatsApp +92 329 2176934. Cash on Delivery nationwide."
        />
        <meta property="og:title" content="Contact | Dressify Mens Clothing" />
      </Head>
      <div className="df-page-title">
        <h1>Contact</h1>
        <p>Questions about an order or sizing? Reach us here.</p>
      </div>

      <div className="df-checkout" style={{ paddingTop: "1rem" }}>
        <div className="df-panel">
          <h2>Store</h2>
          <p style={{ color: "#6b6b6b", marginTop: 0 }}>
            Dressify Mens Clothing, Pakistan — men&apos;s streetwear only.
          </p>
          <p>
            <a href="tel:+923292176934">+92 329 2176934</a>
          </p>
          <p>
            <a href={waHref} target="_blank" rel="noopener noreferrer">
              WhatsApp: +92 329 2176934
            </a>
          </p>
          <p>
            <a href="mailto:support@dressify.com">support@dressify.com</a>
          </p>
          <p style={{ color: "#6b6b6b" }}>
            Cash on Delivery available nationwide.
          </p>
        </div>
        <div className="df-panel">
          <h2>Message</h2>
          <form
            className="df-form"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              const name = data.get("name");
              const phone = data.get("phone");
              const message = data.get("message");
              const body = encodeURIComponent(
                `Hi Dressify,\n\nName: ${name}\nPhone: ${phone}\n\n${message}`
              );
              window.location.href = `mailto:support@dressify.com?subject=${encodeURIComponent(
                "Dressify enquiry"
              )}&body=${body}`;
            }}
          >
            <div className="df-field">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" required />
            </div>
            <div className="df-field">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" required />
            </div>
            <div className="df-field">
              <label htmlFor="message">Message</label>
              <textarea id="message" name="message" rows={5} required />
            </div>
            <button type="submit" className="df-btn">
              Send email
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
