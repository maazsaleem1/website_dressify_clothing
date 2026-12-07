import Link from "next/link";
import {
  formatPrice,
  productImage,
  salePrice,
  listedPrice,
} from "./format";
import { prefetchProduct } from "../../helpers/inventoryService";

export default function ProductCard({ product, priority = false }) {
  if (!product) return null;

  const warm = () => {
    if (product.id) prefetchProduct(product.id);
  };
  const current = salePrice(product);
  const before = listedPrice(product);
  const onSale =
    !!product.onSale ||
    (before > current && current > 0 && product.priceBefore != null);
  const typeLabel = (
    product.websiteCategory?.pathLabel ||
    product.websiteCategory?.name ||
    product.productTypeLabel ||
    product.productType ||
    ""
  )
    .toString()
    .replace(/›/g, "/")
    .replace(/\s*·\s*/g, " / ")
    .trim();
  const isNew = !!product.isNewArrival || !!product.new;

  return (
    <Link
      href={`/product/${product.id}`}
      className="df-card"
      onMouseEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
    >
      <div className="df-card-media">
        <img
          src={productImage(product, priority ? 480 : 360)}
          alt={product.title || product.name || "Product"}
          width={360}
          height={480}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/assets/images/product-placeholder.svg";
          }}
        />
        <div className="df-card-badges">
          {onSale ? (
            <span className="df-badge sale">{product.saleLabel || "Sale"}</span>
          ) : null}
          {isNew ? <span className="df-badge new">New</span> : null}
          {!product.inStock ? (
            <span className="df-badge">Unavailable</span>
          ) : null}
        </div>
      </div>
      <div className="df-card-body">
        {typeLabel ? <p className="df-card-cat">{typeLabel}</p> : null}
        <h3 className="df-card-title">{product.title || product.name}</h3>
        <p className="df-card-price">
          <span className={onSale ? "sale" : undefined}>
            {formatPrice(current)}
          </span>
          {onSale && before > current ? (
            <del>{formatPrice(before)}</del>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
