import React, { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchCategories,
  buildCategoryTree,
} from "../../../helpers/firebase/inventoryService";

const formatCategoryName = (name = "") =>
  String(name)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const SideBar = () => {
  const [tree, setTree] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await fetchCategories();
      if (!mounted) return;
      setTree(buildCategoryTree(result.data || []));
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const closeNav = () => {
    var closemyslide = document.getElementById("mySidenav");
    if (closemyslide) closemyslide.classList.remove("open-side");
  };

  const handleMegaSubmenu = (event) => {
    if (event.target.classList.contains("sub-arrow")) return;
    const next = event.target.nextElementSibling;
    if (!next) return;
    if (next.classList.contains("opensidesubmenu"))
      next.classList.remove("opensidesubmenu");
    else next.classList.add("opensidesubmenu");
  };

  const renderFlatLinks = (nodes, depth = 0) =>
    (nodes || []).flatMap((cat) => {
      const items = [
        <li key={cat.id} style={depth ? { paddingLeft: 12 } : undefined}>
          <Link
            href={`/shop/left_sidebar?category=${cat.id}`}
            onClick={closeNav}
          >
            {formatCategoryName(cat.name)}
          </Link>
        </li>,
      ];
      if (cat.children?.length) {
        items.push(...renderFlatLinks(cat.children, depth + 1));
      }
      return items;
    });

  return (
    <Fragment>
      <div id="mySidenav" className="sidenav">
        <a href={null} className="sidebar-overlay" onClick={closeNav}></a>
        <nav>
          <a href={null} onClick={closeNav}>
            <div className="sidebar-back text-start">
              <i className="fa fa-angle-left pe-2" aria-hidden="true"></i> Back
            </div>
          </a>
          <ul id="sub-menu" className="sidebar-menu">
            <li>
              <a href="#" onClick={(e) => handleMegaSubmenu(e)}>
                categories
                <span className="sub-arrow"></span>
              </a>
              <ul className="mega-menu clothing-menu">
                <li>
                  <div className="link-section">
                    <h5>shop by category</h5>
                    <ul>
                      <li>
                        <Link href="/shop/left_sidebar" onClick={closeNav}>
                          all products
                        </Link>
                      </li>
                      {tree.length === 0 ? (
                        <li>
                          <span className="text-muted">Loading…</span>
                        </li>
                      ) : (
                        renderFlatLinks(tree)
                      )}
                    </ul>
                  </div>
                </li>
              </ul>
            </li>
            <li>
              <Link href="/shop/left_sidebar" onClick={closeNav}>
                shop all
              </Link>
            </li>
            <li>
              <Link href="/page/account/contact" onClick={closeNav}>
                contact
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </Fragment>
  );
};

export default SideBar;
