/**
 * Market POS public API client.
 * Catalog + orders + reviews. No auth.
 * Requires NEXT_PUBLIC_POS_API_URL + NEXT_PUBLIC_POS_SHOP_ID.
 */

const getBase = () =>
  String(process.env.NEXT_PUBLIC_POS_API_URL || "").replace(/\/$/, "");

const getShopId = () => String(process.env.NEXT_PUBLIC_POS_SHOP_ID || "").trim();

function buildUrl(path, params = {}) {
  const base = getBase();
  const shopId = getShopId();
  if (!base) {
    throw new Error("NEXT_PUBLIC_POS_API_URL is not set");
  }
  if (!shopId) {
    throw new Error("NEXT_PUBLIC_POS_SHOP_ID is not set");
  }

  const url = new URL(path, base.endsWith("/") ? base : `${base}/`);
  if (params.shopId !== false) {
    url.searchParams.set("shopId", shopId);
  }
  Object.entries(params).forEach(([key, value]) => {
    if (key === "shopId") return;
    if (value != null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}

async function posFetch(path, params = {}) {
  const isServer = typeof window === "undefined";
  const res = await fetch(buildUrl(path, params), {
    method: "GET",
    headers: { Accept: "application/json" },
    // Server (ISR/home build): reuse briefly. Browser: default + our JS cache.
    cache: isServer ? "force-cache" : "default",
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || `POS API failed (${res.status})`);
  }
  return data;
}

async function parseJsonSafe(res) {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { error: text.slice(0, 120) || `HTTP ${res.status}` };
  }
}

async function posPost(path, body = {}) {
  const base = getBase();
  const shopId = getShopId();
  if (!base) throw new Error("NEXT_PUBLIC_POS_API_URL is not set");
  if (!shopId) throw new Error("NEXT_PUBLIC_POS_SHOP_ID is not set");

  const url = new URL(path, base.endsWith("/") ? base : `${base}/`);
  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ shopId, ...body }),
  });
  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || `POS API failed (${res.status})`);
  }
  return data;
}

/**
 * @param {{
 *   categoryId?: string,
 *   categorySlug?: string,
 *   q?: string,
 *   limit?: number,
 *   productType?: string,
 *   newArrival?: boolean | string,
 * }} [opts]
 */
export async function fetchPosProducts(opts = {}) {
  const { categoryId, categorySlug, q, limit, productType, newArrival } = opts;
  return posFetch("/api/public/products", {
    categoryId,
    categorySlug,
    q,
    limit,
    productType,
    newArrival:
      newArrival === true || newArrival === "true" || newArrival === "1"
        ? "true"
        : undefined,
  });
}

/**
 * Nested website menu tree for side drawer.
 */
export async function fetchPosWebsiteCategories() {
  return posFetch("/api/public/website-categories");
}

/**
 * @param {string} productId
 */
export async function fetchPosProduct(productId) {
  if (!productId) throw new Error("Missing product id");
  return posFetch("/api/public/products", { id: productId });
}

export async function fetchPosCategories() {
  return posFetch("/api/public/categories");
}

export async function fetchPosProductTypes() {
  return posFetch("/api/public/product-types");
}

/**
 * Create online order in POS (Mongo). Server sets orderNumber + Pending.
 * @param {object} payload — without shopId (added automatically)
 */
export async function createPosOrder(payload) {
  return posPost("/api/public/orders", payload);
}

/**
 * Approved reviews for a product.
 * @param {string} productId
 */
export async function fetchPosReviews(productId) {
  if (!productId) throw new Error("Missing product id");
  return posFetch("/api/public/reviews", { productId });
}

/**
 * Submit review (pending until admin approves).
 * @param {object} payload — without shopId
 */
export async function submitPosReview(payload) {
  return posPost("/api/public/reviews", payload);
}

export function getPosShopId() {
  return getShopId();
}

export function isPosConfigured() {
  return Boolean(getBase() && getShopId());
}
