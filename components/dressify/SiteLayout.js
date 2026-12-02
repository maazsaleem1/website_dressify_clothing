import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

export default function SiteLayout({ children }) {
  return (
    <div className="df-page">
      <SiteHeader />
      <main className="df-main">{children}</main>
      <SiteFooter />
    </div>
  );
}
