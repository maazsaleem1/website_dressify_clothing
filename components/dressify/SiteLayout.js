import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import CartAddedPopup from "./CartAddedPopup";
import WhatsAppFloat from "./WhatsAppFloat";

export default function SiteLayout({ children }) {
  return (
    <div className="df-page">
      <SiteHeader />
      <main className="df-main">{children}</main>
      <SiteFooter />
      <CartAddedPopup />
      <WhatsAppFloat />
    </div>
  );
}
