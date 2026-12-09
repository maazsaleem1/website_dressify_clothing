import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

/** Hide categories with 0 products (keep parents that still have stocked children). */
function pruneEmptyMenu(nodes) {
  if (!Array.isArray(nodes)) return [];
  return nodes
    .map((node) => {
      const children = pruneEmptyMenu(node.children || []);
      const count = Number(node.productCount) || 0;
      const isSpecial =
        node.special === "newArrival" || node.slug === "new-arrival";
      if (isSpecial || count > 0 || children.length > 0) {
        return { ...node, children };
      }
      return null;
    })
    .filter(Boolean);
}

function MenuNode({ node, depth, onSelect }) {
  const kids = node.children || [];
  const hasKids = kids.length > 0;
  const [open, setOpen] = useState(depth < 1);
  const isTop = depth === 0;
  const pad = { paddingLeft: `${1 + depth * 0.85}rem` };

  if (!hasKids) {
    return (
      <button
        type="button"
        className={`df-menu-link ${isTop ? "is-top" : ""}`}
        style={pad}
        onClick={() => onSelect(node)}
      >
        <span>{node.name}</span>
        {node.productCount > 0 ? (
          <span className="df-menu-count">{node.productCount}</span>
        ) : null}
      </button>
    );
  }

  return (
    <div className="df-menu-branch">
      <div className="df-menu-row" style={pad}>
        <button
          type="button"
          className={`df-menu-parent ${isTop ? "is-top" : ""} ${
            open ? "is-open" : ""
          }`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <span>{node.name}</span>
          <span className="df-menu-chevron" aria-hidden>
            {open ? "−" : "+"}
          </span>
        </button>
        <button
          type="button"
          className="df-menu-all"
          onClick={() => onSelect(node)}
        >
          All
        </button>
      </div>
      {open
        ? kids.map((child) => (
            <MenuNode
              key={child.id || child.slug}
              node={child}
              depth={depth + 1}
              onSelect={onSelect}
            />
          ))
        : null}
    </div>
  );
}

export default function MenuDrawer({
  open,
  onClose,
  categories,
  loading,
  onSelect,
}) {
  const visibleCategories = useMemo(
    () => pruneEmptyMenu(categories || []),
    [categories]
  );

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="df-drawer-root" role="dialog" aria-modal="true">
      <button
        type="button"
        className="df-drawer-backdrop"
        onClick={onClose}
        aria-label="Close menu"
      />
      <aside className="df-drawer-panel">
        <header className="df-drawer-head">
          <span>Dressify</span>
          <button type="button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <nav className="df-drawer-nav" aria-label="Shop categories">
          {loading ? (
            <p className="df-drawer-status">Loading menu…</p>
          ) : visibleCategories.length === 0 ? (
            <p className="df-drawer-status">
              Menu not available yet. Browse{" "}
              <Link href="/shop" onClick={onClose}>
                Shop
              </Link>
              .
            </p>
          ) : (
            visibleCategories.map((node) => (
              <MenuNode
                key={node.id || node.slug}
                node={node}
                depth={0}
                onSelect={(n) => {
                  onSelect(n);
                  onClose();
                }}
              />
            ))
          )}
        </nav>

        <footer className="df-drawer-foot">
          <Link href="/about" onClick={onClose}>
            About
          </Link>
          <Link href="/contact" onClick={onClose}>
            Contact
          </Link>
          <Link href="/cart" onClick={onClose}>
            Bag
          </Link>
        </footer>
      </aside>
    </div>
  );
}
