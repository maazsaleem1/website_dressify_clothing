import React, { useState, useContext, useEffect } from "react";
import { Collapse } from "reactstrap";
import FilterContext from "../../../helpers/filter/FilterContext";
import {
  fetchCategories,
  buildCategoryTree,
} from "../../../helpers/firebase/inventoryService";
import { useRouter } from "next/router";

const formatCategoryName = (name = "") =>
  String(name)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());

const Category = () => {
  const context = useContext(FilterContext);
  const router = useRouter();
  const [isCategoryOpen, setIsCategoryOpen] = useState(true);
  const toggleCategory = () => setIsCategoryOpen(!isCategoryOpen);
  const setSelectedCategory = context.setSelectedCategory;
  const [tree, setTree] = useState([]);
  const activeId = router.query.category || "";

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

  const updateCategory = (categoryKey) => {
    setSelectedCategory(categoryKey === "all" ? "fashion" : categoryKey);
    const pathname = router.pathname || "/shop/left_sidebar";
    if (categoryKey === "all") {
      router.push(pathname, undefined, { shallow: true });
    } else {
      router.push(
        { pathname, query: { category: categoryKey } },
        undefined,
        { shallow: true }
      );
    }
  };

  const renderNodes = (nodes, depth = 0) =>
    (nodes || []).map((cat) => {
      const isActive = String(activeId) === String(cat.id);
      const hasChildren = cat.children?.length > 0;
      return (
        <li key={cat.id} style={depth ? { paddingLeft: 12 } : undefined}>
          <a
            href={null}
            onClick={() => updateCategory(cat.id)}
            style={{
              fontWeight: isActive ? 600 : hasChildren && depth === 0 ? 600 : 400,
              textDecoration: isActive ? "underline" : "none",
            }}
          >
            {formatCategoryName(cat.name)}
          </a>
          {hasChildren ? (
            <ul className="category-list" style={{ marginTop: 4 }}>
              {renderNodes(cat.children, depth + 1)}
            </ul>
          ) : null}
        </li>
      );
    });

  return (
    <>
      <div className="collection-collapse-block open">
        <h3 className="collapse-block-title" onClick={toggleCategory}>
          Category
        </h3>
        <Collapse isOpen={isCategoryOpen}>
          <div className="collection-collapse-block-content">
            <div className="collection-brand-filter">
              <ul className="category-list">
                <li>
                  <a
                    href={null}
                    onClick={() => updateCategory("all")}
                    style={{
                      fontWeight: !activeId ? 600 : 400,
                      textDecoration: !activeId ? "underline" : "none",
                    }}
                  >
                    all products
                  </a>
                </li>
                {renderNodes(tree)}
              </ul>
            </div>
          </div>
        </Collapse>
      </div>
    </>
  );
};

export default Category;
