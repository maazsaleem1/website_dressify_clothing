/**
 * Catalog service — Market POS public API (replaces Firebase inventory/categories).
 * Keeps the same return shapes so Multikart pages keep working.
 */
import {
  fetchPosProducts,
  fetchPosProduct,
  fetchPosCategories,
  fetchPosProductTypes,
  fetchPosWebsiteCategories,
} from "../pos/pos-api";
import {
  mapPosProductToMultikart,
  mapPosCategoryToUi,
  mapPosProductTypeToUi,
} from "../pos/mapPosProduct";

let inventoryCache = null;
let inventoryCacheAt = 0;
let categoriesCache = null;
let categoriesCacheAt = 0;
let productTypesCache = null;
let productTypesCacheAt = 0;
let websiteMenuCache = null;
let websiteMenuCacheAt = 0;
/** @type {Map<string, { at: number, data: object }>} */
const productCache = new Map();
const TTL_MS = 5 * 60_000;
const PRODUCT_TTL_MS = 10 * 60_000;
const inflightProducts = new Map();

function rememberProducts(items = []) {
  const now = Date.now();
  (items || []).forEach((p) => {
    if (p?.id) productCache.set(String(p.id), { at: now, data: p });
  });
}

export function getCachedProduct(id) {
  if (!id) return null;
  const key = String(id);
  const hit = productCache.get(key);
  if (hit && Date.now() - hit.at < PRODUCT_TTL_MS) return hit.data;
  if (inventoryCache) {
    const fromList = inventoryCache.find((p) => String(p.id) === key);
    if (fromList) {
      productCache.set(key, { at: Date.now(), data: fromList });
      return fromList;
    }
  }
  return null;
}

export function prefetchProduct(id) {
  if (!id || typeof window === "undefined") return;
  const key = String(id);
  if (getCachedProduct(key) && productCache.get(key)) {
    const hit = productCache.get(key);
    if (hit && Date.now() - hit.at < PRODUCT_TTL_MS / 2) return;
  }
  fetchProductById(key).catch(() => {});
}

/**
 * @param {{
 *   categoryId?: string,
 *   categorySlug?: string,
 *   newArrival?: boolean | string,
 *   q?: string,
 *   limit?: number,
 *   productType?: string,
 *   force?: boolean,
 * }} [opts]
 */
export const fetchInventory = async (opts = {}) => {
  const {
    categoryId,
    categorySlug,
    newArrival,
    q,
    limit,
    productType,
    force = false,
  } = opts;
  const isNew =
    newArrival === true || newArrival === "true" || newArrival === "1";
  try {
    const useCache =
      !force &&
      !categoryId &&
      !categorySlug &&
      !isNew &&
      !q &&
      !limit &&
      !productType &&
      inventoryCache &&
      Date.now() - inventoryCacheAt < TTL_MS;

    if (useCache) {
      return { success: true, data: inventoryCache, cached: true };
    }

    const result = await fetchPosProducts({
      categoryId,
      categorySlug,
      newArrival: isNew || undefined,
      q,
      limit,
      productType,
    });
    const items = (result.products || [])
      .map(mapPosProductToMultikart)
      .filter(Boolean);

    rememberProducts(items);

    if (!categoryId && !categorySlug && !isNew && !q && !limit && !productType) {
      inventoryCache = items;
      inventoryCacheAt = Date.now();
    }

    return { success: true, data: items, shop: result.shop };
  } catch (error) {
    console.error("Error fetching POS inventory:", error);
    return {
      success: false,
      error: error.message,
      data: inventoryCache || [],
    };
  }
};

/** Nested POS website menu for side drawer */
export const fetchWebsiteMenu = async ({ force = false } = {}) => {
  try {
    if (
      !force &&
      websiteMenuCache &&
      Date.now() - websiteMenuCacheAt < TTL_MS
    ) {
      return { success: true, data: websiteMenuCache, cached: true };
    }
    const result = await fetchPosWebsiteCategories();
    const data = Array.isArray(result.categories) ? result.categories : [];
    websiteMenuCache = data;
    websiteMenuCacheAt = Date.now();
    return { success: true, data, shop: result.shop };
  } catch (error) {
    console.error("Error fetching website menu:", error);
    return {
      success: false,
      error: error.message,
      data: websiteMenuCache || [],
    };
  }
};

export const fetchProductById = async (id) => {
  try {
    if (!id) return { success: false, error: "Missing product id", data: null };
    const key = String(id);
    if (key === "0") {
      return { success: false, error: "Product not found", data: null };
    }

    const cached = getCachedProduct(key);
    if (cached) {
      return { success: true, data: cached, cached: true };
    }

    if (inflightProducts.has(key)) {
      return inflightProducts.get(key);
    }

    const request = (async () => {
      const result = await fetchPosProduct(key);
      const mapped = mapPosProductToMultikart(result.product);
      if (!mapped) {
        return { success: false, error: "Product not found", data: null };
      }
      rememberProducts([mapped]);
      return { success: true, data: mapped, shop: result.shop };
    })();

    inflightProducts.set(key, request);
    try {
      return await request;
    } finally {
      inflightProducts.delete(key);
    }
  } catch (error) {
    console.error("Error fetching POS product:", error);
    const fallback = getCachedProduct(id);
    return {
      success: Boolean(fallback),
      error: error.message,
      data: fallback,
    };
  }
};

export const fetchCategories = async ({ force = false } = {}) => {
  try {
    if (
      !force &&
      categoriesCache &&
      Date.now() - categoriesCacheAt < TTL_MS
    ) {
      return { success: true, data: categoriesCache, cached: true };
    }

    const result = await fetchPosCategories();
    const data = (result.categories || [])
      .map(mapPosCategoryToUi)
      .filter(Boolean);

    categoriesCache = data;
    categoriesCacheAt = Date.now();

    return { success: true, data, shop: result.shop };
  } catch (error) {
    console.error("Error fetching POS categories:", error);
    return {
      success: false,
      error: error.message,
      data: categoriesCache || [],
    };
  }
};

/**
 * Product type chips (T-Shirt, Pants, custom Kurta, …).
 */
export const fetchProductTypes = async ({ force = false } = {}) => {
  try {
    if (
      !force &&
      productTypesCache &&
      Date.now() - productTypesCacheAt < TTL_MS
    ) {
      return { success: true, data: productTypesCache, cached: true };
    }

    const result = await fetchPosProductTypes();
    const data = (result.productTypes || [])
      .map(mapPosProductTypeToUi)
      .filter(Boolean);

    productTypesCache = data;
    productTypesCacheAt = Date.now();

    return { success: true, data, shop: result.shop };
  } catch (error) {
    console.error("Error fetching POS product types:", error);
    return {
      success: false,
      error: error.message,
      data: productTypesCache || [],
    };
  }
};

/** Exclude women/ladies style category names from storefront UI. */
export const isWomenCategoryName = (name = "") =>
  /women|woman|ladies|girls/i.test(String(name));

export const isActiveCategory = (cat) => {
  if (!cat) return false;
  if (cat.isActive === false) return false;
  if (cat.status === false) return false;
  if (String(cat.status || "").toLowerCase() === "inactive") return false;
  return true;
};

const getParentId = (cat) => {
  const pid = cat?.parentCategoryId ?? cat?.parentId ?? null;
  if (pid === null || pid === undefined || pid === "" || pid === "null") {
    return null;
  }
  return String(pid);
};

const categoryLabel = (c) =>
  c?.name || c?.categoryName || c?.title || "";

/**
 * Flat categories → tree for shop / header sidebar.
 */
export const buildCategoryTree = (categories = []) => {
  const usable = (categories || []).filter(
    (c) =>
      c?.id &&
      categoryLabel(c) &&
      isActiveCategory(c) &&
      !isWomenCategoryName(categoryLabel(c))
  );

  const byId = new Map(
    usable.map((c) => [
      String(c.id),
      { ...c, name: categoryLabel(c), children: [] },
    ])
  );

  const roots = [];
  byId.forEach((node) => {
    const parentId = getParentId(node);
    if (parentId && byId.has(parentId)) {
      byId.get(parentId).children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortNodes = (nodes) => {
    nodes.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    nodes.forEach((n) => sortNodes(n.children || []));
  };
  sortNodes(roots);

  return roots;
};

export const getCategoryFilterIds = (categories = [], selectedId) => {
  if (!selectedId || selectedId === "fashion" || selectedId === "all") {
    return null;
  }

  const usable = (categories || []).filter((c) => c?.id);
  const selected = String(selectedId);
  const ids = new Set([selected]);

  const collectDescendants = (parentId) => {
    usable.forEach((c) => {
      if (getParentId(c) === String(parentId)) {
        const childId = String(c.id);
        if (!ids.has(childId)) {
          ids.add(childId);
          collectDescendants(childId);
        }
      }
    });
  };

  collectDescendants(selected);
  return Array.from(ids);
};

export const productMatchesCategoryFilter = (product, filterIds) => {
  if (!filterIds || !filterIds.length) return true;
  const pid = String(product?.categoryId || "");
  if (filterIds.some((id) => String(id) === pid)) return true;
  const name = String(product?.category || "").toLowerCase();
  return filterIds.some((id) => String(id).toLowerCase() === name);
};
