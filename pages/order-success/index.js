import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

export default function OrderSuccessPage() {
  const router = useRouter();
  const orderNumber = router.query.orderNumber
    ? String(router.query.orderNumber)
    : "";

  return (
    <div className="df-container df-empty" style={{ padding: "4rem 1rem" }}>
      <Head>
        <title>Order Confirmed | Dressify Mens Clothing</title>
        <meta name="robots" content="noindex" />
      </Head>
      <h1
        style={{
          fontFamily: "var(--df-display)",
          fontSize: "2rem",
          marginBottom: "0.5rem",
        }}
      >
        Thank you
      </h1>
      <p>
        Your order{orderNumber ? ` ${orderNumber}` : ""} has been placed and
        sent to the store. Check your email for confirmation if provided.
      </p>
      <Link href="/shop" className="df-btn" style={{ marginTop: "1.25rem" }}>
        Continue shopping
      </Link>
    </div>
  );
}
