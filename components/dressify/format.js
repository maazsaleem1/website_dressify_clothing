/** Local file that exists — never use missing .jpg (Next returns 500). */
export const PRODUCT_PLACEHOLDER = "/assets/images/product-placeholder.svg";

const FALLBACK = PRODUCT_PLACEHOLDER;

export function formatPrice(value) {
  const n = Number(value) || 0;
  return `Rs. ${n.toLocaleString("en-PK")}`;
}

/**
 * Resize/compress Cloudinary URLs on the CDN (WebP/AVIF + width).
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeImageUrl(url, width = 600) {
  const src = String(url || "").trim();
  if (!src || src.startsWith("/") || src.startsWith("data:")) return src || FALLBACK;
  if (!src.includes("res.cloudinary.com") || !src.includes("/image/upload/")) {
    return src;
  }

  const w = Math.max(80, Math.min(1600, Math.round(Number(width) || 600)));
  const transform = `f_auto,q_auto:eco,c_limit,w_${w},dpr_auto`;

  // Replace existing upload transforms, or insert after /upload/
  if (/\/image\/upload\/(?:[^/]+,)*?(?:f_auto|q_auto|w_\d+)/.test(src)) {
    return src.replace(
      /\/image\/upload\/[^/]+\//,
      `/image/upload/${transform}/`
    );
  }

  return src.replace("/image/upload/", `/image/upload/${transform}/`);
}

export function productImage(product, width = 600) {
  if (!product) return FALLBACK;

  let raw = "";
  if (product.imageUrl && String(product.imageUrl).trim()) {
    raw = String(product.imageUrl).trim();
  } else {
    const firstImg = product.images?.[0];
    if (typeof firstImg === "string" && firstImg.trim()) raw = firstImg.trim();
    else if (firstImg?.src && String(firstImg.src).trim()) {
      raw = String(firstImg.src).trim();
    } else {
      const colors = product.colorOptions || product.websiteColors || [];
      for (const c of colors) {
        const src = c?.imageUrl || c?.image;
        if (src && String(src).trim()) {
          raw = String(src).trim();
          break;
        }
      }
    }
  }

  if (!raw) return FALLBACK;
  return optimizeImageUrl(raw, width);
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
