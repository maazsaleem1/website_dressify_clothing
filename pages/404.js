import Link from "next/link";

export default function NotFound() {
  return (
    <div className="df-container df-empty" style={{ padding: "4rem 1rem" }}>
      <div className="df-empty-box">
        <h3>Page not found</h3>
        <p>This page doesn’t exist in the Dressify store.</p>
        <Link href="/" className="df-btn">
          Back home
        </Link>
      </div>
    </div>
  );
}
