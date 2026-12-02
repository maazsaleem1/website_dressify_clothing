/** Local file that exists — never use missing .jpg (Next returns 500). */
export const PRODUCT_PLACEHOLDER = "/assets/images/product-placeholder.svg";

const FALLBACK = PRODUCT_PLACEHOLDER;

export function formatPrice(value) {
  const n = Number(value) || 0;
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

export function productImage(product) {
  if (!product) return FALLBACK;

  if (product.imageUrl && String(product.imageUrl).trim()) {
    return String(product.imageUrl).trim();
  }

  const firstImg = product.images?.[0];
  if (typeof firstImg === "string" && firstImg.trim()) return firstImg.trim();
  if (firstImg?.src && String(firstImg.src).trim()) {
    return String(firstImg.src).trim();
  }

  const colors = product.colorOptions || product.websiteColors || [];
  for (const c of colors) {
    const src = c?.imageUrl || c?.image;
    if (src && String(src).trim()) return String(src).trim();
  }

  return FALLBACK;
}

/** Current sell price (after sale) */
export function salePrice(product) {
  if (product?.priceAfter != null) return Number(product.priceAfter) || 0;
  if (product?.onSale && product?.priceBefore != null) {
    const before = Number(product.priceBefore) || 0;
    const discount = Number(product.discount) || 0;
    if (discount > 0 && before > 0) {
      return Math.round(before - (before * discount) / 100);
    }
  }
  const price = Number(product?.price) || 0;
  const discount = Number(product?.discount) || 0;
  if (discount > 0) {
    return Math.round(price - (price * discount) / 100);
  }
  return Number(product?.onlinePrice ?? price) || price;
}

export function listedPrice(product) {
  if (product?.onSale && product?.priceBefore != null) {
    return Number(product.priceBefore) || 0;
  }
  return Number(product?.price) || salePrice(product);
}
