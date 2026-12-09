import { fetchInventory } from "../helpers/inventoryService";

const SITE = "https://dressifyclothing.com";

function xmlEscape(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function SiteMap() {
  return null;
}

export async function getServerSideProps({ res }) {
  const staticUrls = [
    "",
    "/shop",
    "/shop?newArrival=1",
    "/about",
    "/contact",
  ];

  let productUrls = [];
  try {
    const inv = await fetchInventory({ force: true });
    productUrls = (inv.data || [])
      .filter((p) => p?.id)
      .map((p) => `/product/${p.id}`);
  } catch (err) {
    console.error("sitemap products:", err);
  }

  const urls = [...staticUrls, ...productUrls];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url>
    <loc>${xmlEscape(`${SITE}${path}`)}</loc>
    <changefreq>daily</changefreq>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(body);
  res.end();
  return { props: {} };
}

export default SiteMap;
