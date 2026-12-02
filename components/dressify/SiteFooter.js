import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="df-footer">
      <div className="df-container df-footer-grid">
        <div>
          <Link href="/" className="df-logo">
            Dressi<span>fy</span>
          </Link>
          <p>
            Contemporary clothing for everyday wear. Nationwide delivery with
            Cash on Delivery and EasyPaisa.
          </p>
        </div>
        <div>
          <h3>Shop</h3>
          <div className="df-footer-links">
            <Link href="/shop">All products</Link>
            <Link href="/cart">Shopping bag</Link>
            <Link href="/checkout">Checkout</Link>
          </div>
        </div>
        <div>
          <h3>Customer care</h3>
          <div className="df-footer-links">
            <Link href="/contact">Contact us</Link>
            <a href="tel:+923343092263">+92 334 3092263</a>
            <a href="mailto:support@dressify.com">support@dressify.com</a>
          </div>
        </div>
      </div>
      <div className="df-container df-footer-bottom">
        © {new Date().getFullYear()} Dressify · All rights reserved
      </div>
    </footer>
  );
}
