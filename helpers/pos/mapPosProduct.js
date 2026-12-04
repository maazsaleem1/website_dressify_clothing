import { PRODUCT_PLACEHOLDER } from "../../components/dressify/format";

const PLACEHOLDER = PRODUCT_PLACEHOLDER;
const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

function collectColorImageUrls(p) {
  const from = [];
  const pools = [p.colorOptions, p.websiteColors];
  pools.forEach((list) => {
    if (!Array.isArray(list)) return;
    list.forEach((c) => {
      const src = c?.imageUrl || c?.image;
      if (src && String(src).trim()) from.push(String(src).trim());
    });
  });
  return from;
}

function normalizeImages(p) {
  const raw = [];
  if (Array.isArray(p.images)) {
    p.images.forEach((u) => {
      const src = typeof u === "string" ? u : u?.src;
      if (src && String(src).trim()) raw.push(String(src).trim());
    });
  }
  if (p.imageUrl && String(p.imageUrl).trim()) {
    raw.push(String(p.imageUrl).trim());
  }
  // POS may only put photos on colour swatches
  collectColorImageUrls(p).forEach((src) => raw.push(src));
  const unique = [...new Set(raw)].slice(0, 4);
  if (!unique.length) unique.push(PLACEHOLDER);
  return unique.map((src, i) => ({
    image_id: i + 1,
    id: i + 1,
    alt: p.name || "Product",
    src,
  }));
}

function sortSizes(sizes) {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return String(a).localeCompare(String(b));
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}

/**
 * Prefer API sizeOptions (admin website clicks). Never expose stock counts.
 */
function buildSizeOptions(p) {
  if (Array.isArray(p.sizeOptions) && p.sizeOptions.length) {
    return p.sizeOptions
      .map((opt) => {
        const size = String(opt.size || "").trim();
        if (!size) return null;
        const available =
          opt.available === true ||
          (opt.available !== false && opt.disabled !== true);
        return {
          size,
          available,
          disabled: opt.disabled === true || !available,
        };
      })
      .filter(Boolean);
  }

  const websiteSizes = Array.isArray(p.websiteSizes)
    ? p.websiteSizes.map((s) => String(s).trim()).filter(Boolean)
    : [];

  if (websiteSizes.length) {
    const catalog = Array.isArray(p.sizes)
      ? p.sizes.map(String)
      : [...websiteSizes];
    const pool = sortSizes([
      ...new Set([...SIZE_ORDER.filter((s) => catalog.includes(s) || websiteSizes.includes(s)), ...catalog, ...websiteSizes]),
    ]);
    return pool.map((size) => {
      const available = websiteSizes.includes(size);
      return { size, available, disabled: !available };
    });
  }

  if (Array.isArray(p.sizes) && p.sizes.length) {
    return sortSizes(p.sizes.map(String)).map((size) => ({
      size,
      available: true,
      disabled: false,
    }));
  }

  if (Array.isArray(p.variants) && p.variants.length) {
    const bySize = new Map();
    p.variants.forEach((v) => {
      const size =
        v.size != null && String(v.size).trim() ? String(v.size).trim() : null;
      if (!size) return;
      const available =
        v.available !== false &&
        v.disabled !== true &&
        (v.stock == null || Number(v.stock) > 0);
      const prev = bySize.get(size);
      bySize.set(size, {
        size,
        available: prev ? prev.available || available : available,
      });
    });
    return sortSizes([...bySize.keys()]).map((size) => {
      const available = bySize.get(size).available;
      return { size, available, disabled: !available };
    });
  }

  return [];
}

function buildColorOptions(p) {
  if (Array.isArray(p.colorOptions) && p.colorOptions.length) {
    return p.colorOptions
      .map((c) => {
        const name = String(c.name || c.color || "").trim();
        if (!name) return null;
        const available =
          c.available === true ||
          (c.available !== false && c.disabled !== true);
        return {
          name,
          hex: c.hex || c.colorHex || "#cccccc",
          imageUrl: c.imageUrl || c.image || "",
          available,
          disabled: c.disabled === true || !available,
        };
      })
      .filter(Boolean);
  }

  // Fallback: plain color names without per-colour photos
  if (Array.isArray(p.colors) && p.colors.length) {
    return p.colors
      .map((c) => {
        const name = typeof c === "string" ? c : c?.name;
        if (!name) return null;
        return {
          name: String(name),
          hex: (typeof c === "object" && (c.hex || c.colorHex)) || "#cccccc",
          imageUrl: (typeof c === "object" && (c.imageUrl || c.image)) || "",
          available: true,
          disabled: false,
        };
      })
      .filter(Boolean);
  }

  return [];
}

function buildPricing(p) {
  const priceAfter =
    p.priceAfter != null
      ? Number(p.priceAfter)
      : p.price != null
        ? Number(p.price)
        : Number(p.onlineSalePrice ?? p.posSalePrice) || 0;

  let priceBefore =
    p.priceBefore != null
      ? Number(p.priceBefore)
      : p.posSalePrice != null &&
          p.onlineSalePrice != null &&
          Number(p.posSalePrice) > Number(p.onlineSalePrice)
        ? Number(p.posSalePrice)
        : null;

  const onSale =
    typeof p.onSale === "boolean"
      ? p.onSale
      : priceBefore != null && priceBefore > priceAfter && priceAfter > 0;

  if (!onSale) priceBefore = null;

  const saleLabel = p.saleLabel || (onSale ? "Sale" : null);
  let discount = 0;
  if (onSale && priceBefore > 0 && priceBefore > priceAfter) {
    discount = Math.round(((priceBefore - priceAfter) / priceBefore) * 100);
  }

  return {
    // Multikart-compat: `price` = listed/before when on sale
    price: onSale && priceBefore != null ? priceBefore : priceAfter,
    priceBefore,
    priceAfter,
    onSale,
    saleLabel,
    discount,
    onlinePrice: priceAfter,
    sellingPrice: priceBefore != null ? priceBefore : priceAfter,
  };
}

/**
 * POS size chart for PDP measurement table. null → hide UI.
 */
function mapSizeGuide(raw) {
  if (!raw || typeof raw !== "object") return null;
  const columns = Array.isArray(raw.columns)
    ? raw.columns.map((c) => String(c || "").trim()).filter(Boolean)
    : [];
  const rows = Array.isArray(raw.rows)
    ? raw.rows
        .filter((r) => r && typeof r === "object")
        .map((r) => {
          const row = {};
          columns.forEach((col) => {
            const val = r[col];
            row[col] = val == null || val === "" ? "" : String(val);
          });
          return row;
        })
        .filter((r) => columns.some((col) => r[col]))
    : [];
  if (!columns.length || !rows.length) return null;

  const unitRaw = String(raw.unit || "").toLowerCase();
  const unit = unitRaw === "cm" ? "cm" : unitRaw === "inches" ? "inches" : raw.unit || null;

  return {
    id: raw.id ? String(raw.id) : "",
    name: String(raw.name || "").trim(),
    categoryLabel: raw.categoryLabel != null ? String(raw.categoryLabel) : null,
    unit,
    columns,
    rows,
  };
}

/**
 * Map POS public product → Dressify UI (no stock/piece counts for display).
 */
export function mapPosProductToMultikart(p) {
  if (!p) return null;

  const images = normalizeImages(p);
  const sizeOptions = buildSizeOptions(p);
  const colorOptions = buildColorOptions(p);
  const sizeGuide = mapSizeGuide(p.sizeGuide);
  const websiteSizes = Array.isArray(p.websiteSizes)
    ? p.websiteSizes.map(String)
    : sizeOptions.filter((o) => o.available).map((o) => o.size);
  const pricing = buildPricing(p);

  const variants = (Array.isArray(p.variants) ? p.variants : []).map((v, i) => {
    const size = v.size != null && String(v.size).trim() ? String(v.size) : "";
    const fromOpt = size ? sizeOptions.find((o) => o.size === size) : null;
    const available =
      v.available !== false &&
      v.disabled !== true &&
      (fromOpt ? fromOpt.available : sizeOptions.length ? false : true);
    return {
      id: v.id || i + 1,
      sku: v.barcode || `${p.id}-${size}-${v.color || ""}`,
      size: size || "One Size",
      color: v.color || "",
      image_id: 1,
      available,
      quantity: available ? 99 : 0,
      price: v.price != null ? Number(v.price) : pricing.priceAfter,
    };
  });

  const hasSelectableSize = sizeOptions.some((o) => o.available);
  const canBuy =
    sizeOptions.length > 0 ? hasSelectableSize : p.inStock !== false;

  const productType = p.productType || p.typeValue || "";
  const productTypeLabel =
    p.productTypeLabel || p.typeLabel || productType || "";

  return {
    id: p.id,
    title: p.name || "Unnamed Product",
    productName: p.name || "Unnamed Product",
    name: p.name || "Unnamed Product",
    description: String(p.description || p.productDescription || "").trim(),
    careGuide: "",
    type: "fashion",
    productType,
    productTypeLabel,
    brand: p.brand?.name || "",
    brandId: p.brand?.id || "",
    category: p.category?.name || "fashion",
    categoryId: p.category?.id || "",
    ...pricing,
    sale: pricing.onSale,
    new: !!p.isNewArrival || !!p.new,
    sku: p.articleNo || "",
    articleNo: p.articleNo || "",
    variants,
    images,
    imageUrl:
      (p.imageUrl && String(p.imageUrl).trim()) ||
      images[0]?.src ||
      collectColorImageUrls(p)[0] ||
      PLACEHOLDER,
    colors: colorOptions.map((c) => c.name),
    colorOptions,
    sizes: sizeOptions.map((o) => o.size),
    sizeOptions,
    sizeGuide,
    websiteSizes,
    inStock: canBuy,
    isNewArrival: !!p.isNewArrival,
    websiteCategory: p.websiteCategory || null,
    updatedAt: p.updatedAt || null,
  };
}

/**
 * @param {{ value?: string, label?: string, isCustom?: boolean, productCount?: number }} t
 */
export function mapPosProductTypeToUi(t) {
  if (!t) return null;
  const value = String(t.value || t.id || "").trim();
  if (!value) return null;
  return {
    value,
    label: String(t.label || t.name || value),
    isCustom: !!t.isCustom,
    productCount: t.productCount ?? 0,
  };
}

export function mapPosCategoryToUi(c) {
  if (!c) return null;
  return {
    id: c.id,
    name: c.name || "",
    productCount: c.productCount ?? 0,
    isActive: true,
    parentCategoryId: null,
  };
}
