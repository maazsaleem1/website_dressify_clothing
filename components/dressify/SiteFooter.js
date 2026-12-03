import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="df-footer df-footer-dark" id="contact">
      <div className="df-container df-footer-simple">
        <div>
          <Link href="/" className="df-logo df-logo-left">
            Dressify
          </Link>
          <p>
            Contemporary menswear for everyday wear. Nationwide delivery with
            Cash on Delivery and EasyPaisa.
          </p>
        </div>
        <nav className="df-footer-nav" aria-label="Footer">
          <Link href="/shop">Shop</Link>
          <Link href="/shop?newArrival=1">New Arrival</Link>
          <Link href="/contact">Contact</Link>
        </nav>
      </div>
      <div className="df-container df-footer-bottom">
        © {new Date().getFullYear()} Dressify · All rights reserved
      </div>
    </footer>
  );
}
