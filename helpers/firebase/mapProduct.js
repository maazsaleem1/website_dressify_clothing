const PLACEHOLDER = "/assets/images/product-placeholder.svg";

const parseMoney = (val) => {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") return Number.isFinite(val) ? val : null;
  const cleaned = String(val).replace(/[^\d.-]/g, "");
  if (!cleaned) return null;
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : null;
};

const getImages = (raw) => {
  const urls = [];
  if (raw.imageUrl && String(raw.imageUrl).trim()) {
    urls.push(String(raw.imageUrl).trim());
  }
  if (Array.isArray(raw.productImages)) {
    raw.productImages.forEach((url) => {
      if (url && String(url).trim() && !urls.includes(String(url).trim())) {
        urls.push(String(url).trim());
      }
    });
  }
  if (!urls.length) urls.push(PLACEHOLDER);
  // Do NOT duplicate the same image — Multikart backImage would look like double product

  return urls.map((src, i) => ({
    image_id: i + 1,
    id: i + 1,
    alt: raw.productName || "Product",
    src,
  }));
};

const getVariants = (raw) => {
  const sizes = raw.sizes;
  if (Array.isArray(sizes) && sizes.length > 0) {
    return sizes.map((entry, i) => {
      if (typeof entry === "object" && entry !== null) {
        const size = entry.size || entry.name || "One Size";
        const quantity = parseInt(entry.quantity, 10);
        return {
          id: i + 1,
          sku: raw.sku || `${raw.id}-${size}`,
          size,
          color: "",
          image_id: 1,
          quantity: Number.isFinite(quantity) ? quantity : 0,
        };
      }
      return {
        id: i + 1,
        sku: raw.sku || `${raw.id}-${entry}`,
        size: String(entry),
        color: "",
        image_id: 1,
        quantity: 99,
      };
    });
  }

  return [
    {
      id: 1,
      sku: raw.sku || String(raw.id),
      size: "One Size",
      color: "",
      image_id: 1,
      quantity: parseInt(raw.quantity, 10) || 99,
    },
  ];
};

const getStock = (variants) =>
  variants.reduce((sum, v) => sum + (parseInt(v.quantity, 10) || 0), 0);

/**
 * Map Firestore inventory doc → Multikart product shape.
 */
export const mapInventoryToMultikart = (raw) => {
  const online =
    parseMoney(raw.onlinePrice) ??
    parseMoney(raw.sellingPrice) ??
    parseMoney(raw.price) ??
    parseMoney(raw.salePrice) ??
    parseMoney(raw.retailPrice) ??
    0;
  const selling =
    parseMoney(raw.sellingPrice) ??
    parseMoney(raw.onlinePrice) ??
    parseMoney(raw.price) ??
    parseMoney(raw.costPerUnit) ??
    online;

  let price = online;
  let discount = 0;

  if (selling > online && online > 0) {
    // Multikart shows: del = price, current = price - discount%
    price = selling;
    discount = Math.round(((selling - online) / selling) * 100);
  } else if (online > 0) {
    price = online;
    discount = 0;
  } else if (selling > 0) {
    price = selling;
    discount = 0;
  }

  const variants = getVariants(raw);
  const images = getImages(raw);
  const isNew =
    raw.isNew === true ||
    raw.new === true ||
    String(raw.tag || "").toLowerCase() === "new" ||
    String(raw.status || "").toLowerCase() === "new";
  const isSale =
    raw.isSale === true ||
    raw.sale === true ||
    discount > 0 ||
    String(raw.tag || "").toLowerCase() === "sale";

  return {
    id: raw.id,
    title: raw.productName || "Unnamed Product",
    description: raw.description || "",
    careGuide: raw.careGuide || "",
    type: "fashion",
    brand: raw.brandName || raw.brandId || "",
    category: raw.categoryName || raw.categoryId || "fashion",
    categoryId: raw.categoryId || "",
    brandId: raw.brandId || "",
    price,
    discount,
    new: isNew,
    sale: isSale,
    stock: getStock(variants),
    sku: raw.sku || "",
    variants,
    images,
    onlinePrice: online || price,
    sellingPrice: selling || price,
    imageUrl: images[0]?.src || PLACEHOLDER,
    productName: raw.productName || "Unnamed Product",
  };
};

export const isOnlineProduct = (raw) => {
  if (raw.onlineStatus !== true) return false;
  const status = String(raw.status || "").toLowerCase();
  if (status === "hidden" || status === "hide") return false;
  return true;
};

export const getDefaultSize = (product) => {
  if (!product?.variants?.length) return "One Size";
  const withStock = product.variants.find((v) => (v.quantity || 0) > 0);
  return (withStock || product.variants[0]).size || "One Size";
};

export const getUnitPrice = (product) => {
  if (!product) return 0;
  const price = parseFloat(product.price) || 0;
  const discount = parseFloat(product.discount) || 0;
  return price - (price * discount) / 100;
};
