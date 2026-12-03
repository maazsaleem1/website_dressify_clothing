const ORG = {
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  "@id": "https://dressifyclothing.com/#organization",
  name: "Dressify Mens Clothing",
  alternateName: ["Dressify", "Dressify Clothing"],
  url: "https://dressifyclothing.com",
  logo: "https://dressifyclothing.com/favicon.png",
  image: "https://dressifyclothing.com/favicon.png",
  description:
    "Dressify Mens Clothing is a contemporary men's fashion storefront in Pakistan. We sell men's streetwear including pants, t-shirts, and casual wear with Cash on Delivery and EasyPaisa nationwide.",
  telephone: "+923343092263",
  email: "support@dressify.com",
  areaServed: {
    "@type": "Country",
    name: "Pakistan",
  },
  address: {
    "@type": "PostalAddress",
    addressCountry: "PK",
  },
  brand: {
    "@type": "Brand",
    name: "Dressify Mens Clothing",
  },
  knowsAbout: [
    "Men's clothing",
    "Menswear",
    "Men's pants",
    "Men's t-shirts",
    "Streetwear Pakistan",
  ],
  sameAs: ["https://dressifyclothing.com"],
  potentialAction: {
    "@type": "SearchAction",
    target: "https://dressifyclothing.com/shop?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default function BrandJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }}
    />
  );
}
