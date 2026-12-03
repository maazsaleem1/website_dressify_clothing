import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import ProductCard from "../../components/dressify/ProductCard";
import {
  fetchInventory,
  fetchProductTypes,
  fetchWebsiteMenu,
} from "../../helpers/firebase/inventoryService";

function findMenuNode(nodes, slug) {
  if (!slug || !Array.isArray(nodes)) return null;
  for (const n of nodes) {
    if (String(n.slug) === String(slug)) return n;
    const child = findMenuNode(n.children || [], slug);
    if (child) return child;
  }
  return null;
}

export default function ShopPage() {
  const router = useRouter();
  const productType = router.query.type ? String(router.query.type) : "";
  const categorySlug = router.query.categorySlug
    ? String(router.query.categorySlug)
    : "";
  const newArrival =
    router.query.newArrival === "1" ||
    router.query.newArrival === "true" ||
    categorySlug === "new-arrival";

  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [typesRes, menuRes] = await Promise.all([
        fetchProductTypes(),
        fetchWebsiteMenu(),
      ]);
      if (!mounted) return;
      setProductTypes(typesRes.data || []);
      setMenu(menuRes.data || []);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const inv = await fetchInventory({
        productType: !categorySlug && !newArrival ? productType || undefined : undefined,
        categorySlug:
          !newArrival && categorySlug ? categorySlug : undefined,
        newArrival: newArrival || undefined,
        q: search || undefined,
      });
      if (!mounted) return;
      setProducts(inv.data || []);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [productType, categorySlug, newArrival, search]);

  const title = useMemo(() => {
    if (newArrival) return "New Arrival";
    if (categorySlug) {
      const node = findMenuNode(menu, categorySlug);
      return node?.name || categorySlug;
    }
    if (!productType) return "Shop";
    const t = productTypes.find((x) => String(x.value) === productType);
    return t?.label || productType;
  }, [productType, productTypes, categorySlug, newArrival, menu]);

  const clearFilters = () => {
    router.push({ pathname: "/shop" }, undefined, { shallow: true });
  };

  const setType = (value) => {
    const query = {};
    if (value) query.type = value;
    router.push({ pathname: "/shop", query }, undefined, { shallow: true });
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(q.trim());
  };

  const hasMenuFilter = Boolean(categorySlug || newArrival);

  return (
    <section className="df-plp">
      <div className="df-container">
        <header className="df-plp-head">
          <h1>{title}</h1>
          <p className="df-plp-count" aria-live="polite">
            {loading
              ? "Loading…"
              : `${products.length} product${products.length === 1 ? "" : "s"}`}
          </p>
          {!hasMenuFilter ? (
            <nav className="df-plp-types" aria-label="Product types">
              <button
                type="button"
                className={!productType ? "is-active" : undefined}
                onClick={() => setType("")}
              >
                All
              </button>
              {productTypes.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={
                    String(t.value) === productType ? "is-active" : undefined
                  }
                  onClick={() => setType(String(t.value))}
                >
                  {t.label}
                </button>
              ))}
            </nav>
          ) : (
            <nav className="df-plp-types" aria-label="Category filter">
              <button type="button" onClick={clearFilters}>
                All
              </button>
              <button type="button" className="is-active">
                {title}
              </button>
            </nav>
          )}
        </header>

        <div className="df-plp-toolbar">
          <form className="df-plp-search" onSubmit={submitSearch}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">
              Search
            </button>
          </form>
          {search ? (
            <button
              type="button"
              className="df-plp-clear"
              onClick={() => {
                setQ("");
                setSearch("");
              }}
            >
              Clear search
            </button>
          ) : null}
        </div>

        {loading ? (
          <div className="df-grid df-skeleton-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="df-skel" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="df-empty">
            <div className="df-empty-box">
              <h3>No products</h3>
              <p>
                {hasMenuFilter
                  ? "No products in this category yet."
                  : productType
                    ? "No items for this type yet. Try All, or set Product type in POS."
                    : "Mark items “Show on website” in POS to list them here."}
              </p>
            </div>
          </div>
        ) : (
          <div className="df-grid df-grid-plp">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
