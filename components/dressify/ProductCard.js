import Link from "next/link";
import {
  formatPrice,
  productImage,
  salePrice,
  listedPrice,
} from "./format";

export default function ProductCard({ product }) {
  if (!product) return null;
  const current = salePrice(product);
  const before = listedPrice(product);
  const onSale =
    !!product.onSale ||
    (before > current && current > 0 && product.priceBefore != null);
  const typeLabel = product.productTypeLabel || product.productType;

  return (
    <Link href={`/product/${product.id}`} className="df-card">
      <div className="df-card-media">
        <img
          src={productImage(product)}
          alt={product.title || product.name || "Product"}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/assets/images/product-placeholder.svg";
          }}
        />
        {onSale ? (
          <span className="df-badge sale">{product.saleLabel || "Sale"}</span>
        ) : null}
        {!product.inStock ? <span className="df-badge">Unavailable</span> : null}
        <div className="df-card-overlay">
          <span>View</span>
        </div>
      </div>
      <div className="df-card-body">
        {typeLabel ? <p className="df-card-cat">{typeLabel}</p> : null}
        <h3 className="df-card-title">{product.title || product.name}</h3>
        <p className="df-card-price">
          {onSale && before > current ? (
            <del>{formatPrice(before)}</del>
          ) : null}
          <span className={onSale ? "sale" : undefined}>{formatPrice(current)}</span>
        </p>
      </div>
    </Link>
  );
}
