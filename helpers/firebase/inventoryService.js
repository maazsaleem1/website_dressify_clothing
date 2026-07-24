import { collection, doc, getDoc, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../../firebase/config";
import { isOnlineProduct, mapInventoryToMultikart } from "./mapProduct";

export const fetchInventory = async () => {
  try {
    let snapshot;
    try {
      snapshot = await getDocs(query(collection(db, "inventory"), orderBy("productName", "asc")));
    } catch (e) {
      snapshot = await getDocs(collection(db, "inventory"));
    }

    const items = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter(isOnlineProduct)
      .map(mapInventoryToMultikart);

    return { success: true, data: items };
  } catch (error) {
    console.error("Error fetching inventory:", error);
    return { success: false, error: error.message, data: [] };
  }
};

export const fetchProductById = async (id) => {
  try {
    if (!id) return { success: false, error: "Missing product id", data: null };
    const snap = await getDoc(doc(db, "inventory", String(id)));
    if (!snap.exists()) {
      return { success: false, error: "Product not found", data: null };
    }
    const raw = { id: snap.id, ...snap.data() };
    if (!isOnlineProduct(raw)) {
      return { success: false, error: "Product not available", data: null };
    }
    return { success: true, data: mapInventoryToMultikart(raw) };
  } catch (error) {
    console.error("Error fetching product:", error);
    return { success: false, error: error.message, data: null };
  }
};

export const fetchCategories = async () => {
  try {
    const snapshot = await getDocs(collection(db, "categories"));
    const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { success: false, error: error.message, data: [] };
  }
};

/** Exclude women/ladies style category names from storefront UI. */
export const isWomenCategoryName = (name = "") =>
  /women|woman|ladies|girls/i.test(String(name));

export const isActiveCategory = (cat) => {
  if (!cat) return false;
  // Only hide when admin explicitly marks inactive
  if (cat.isActive === false) return false;
  if (cat.status === false) return false;
  if (String(cat.status || "").toLowerCase() === "inactive") return false;
  return true;
};

const getParentId = (cat) => {
  const pid = cat?.parentCategoryId ?? cat?.parentId ?? null;
  if (pid === null || pid === undefined || pid === "" || pid === "null") return null;
  return String(pid);
};

const categoryLabel = (c) =>
  c?.name || c?.categoryName || c?.title || "";

/**
 * Flat admin categories → tree for shop / header sidebar.
 * Shows everything admin has (with a name). Tree if parentCategoryId set; else flat.
 */
export const buildCategoryTree = (categories = []) => {
  const usable = (categories || []).filter(
    (c) => c?.id && categoryLabel(c) && isActiveCategory(c) && !isWomenCategoryName(categoryLabel(c))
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

/**
 * Ids to match against inventory.categoryId for a selected category.
 * Parent → parent id + all descendant ids. Child → just that id.
 */
export const getCategoryFilterIds = (categories = [], selectedId) => {
  if (!selectedId || selectedId === "fashion" || selectedId === "all") return null;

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
  // legacy: some products may store category name
  const name = String(product?.category || "").toLowerCase();
  return filterIds.some((id) => String(id).toLowerCase() === name);
};
