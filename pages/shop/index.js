import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import ProductCard from "../../components/dressify/ProductCard";
import {
  fetchInventory,
  fetchProductTypes,
} from "../../helpers/firebase/inventoryService";

export default function ShopPage() {
  const router = useRouter();
  const productType = router.query.type ? String(router.query.type) : "";
  const [q, setQ] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [productTypes, setProductTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const typesRes = await fetchProductTypes();
      if (!mounted) return;
      setProductTypes(typesRes.data || []);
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
        productType: productType || undefined,
        q: search || undefined,
      });
      if (!mounted) return;
      setProducts(inv.data || []);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [productType, search]);

  const title = useMemo(() => {
    if (!productType) return "Shop";
    const t = productTypes.find((x) => String(x.value) === productType);
    return t?.label || productType;
  }, [productType, productTypes]);

  const setType = (value) => {
    const query = { ...router.query };
    delete query.category;
    if (value) query.type = value;
    else delete query.type;
    router.push({ pathname: "/shop", query }, undefined, { shallow: true });
  };

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(q.trim());
  };

  return (
    <section className="df-plp">
      <div className="df-container">
        <header className="df-plp-head">
          <h1>{title}</h1>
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
        </header>

        <div className="df-plp-toolbar">
          <p className="df-plp-count" aria-live="polite">
            {loading
              ? "Loading…"
              : `${products.length} product${products.length === 1 ? "" : "s"}`}
            {search ? (
              <span className="df-plp-search-tag">
                {" "}
                · “{search}”
                <button
                  type="button"
                  className="df-plp-clear"
                  onClick={() => {
                    setQ("");
                    setSearch("");
                  }}
                >
                  Clear
                </button>
              </span>
            ) : null}
          </p>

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
                {productType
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
