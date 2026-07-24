import React, { useState, useContext, useEffect, useMemo } from "react";
import { Col, Row, Media, Button } from "reactstrap";
import FilterContext from "../../../helpers/filter/FilterContext";
import ProductItem from "../../../components/common/product-box/ProductBox1";
import { CurrencyContext } from "../../../helpers/Currency/CurrencyContext";
import PostLoader from "../../../components/common/PostLoader";
import CartContext from "../../../helpers/cart";
import { WishlistContext } from "../../../helpers/wishlist/WishlistContext";
import { CompareContext } from "../../../helpers/Compare/CompareContext";
import {
  fetchInventory,
  fetchCategories,
  getCategoryFilterIds,
  productMatchesCategoryFilter,
} from "../../../helpers/firebase/inventoryService";
import { getUnitPrice } from "../../../helpers/firebase/mapProduct";
import { useRouter } from "next/router";

const SHOP_BANNER = "/assets/images/home-banner/1.jpg";

const ProductList = ({ colClass, layoutList, openSidebar, noSidebar }) => {
  const cartContext = useContext(CartContext);
  const quantity = cartContext.quantity;
  const wishlistContext = useContext(WishlistContext);
  const compareContext = useContext(CompareContext);
  const router = useRouter();
  const [limit, setLimit] = useState(10);
  const curContext = useContext(CurrencyContext);
  const [grid, setGrid] = useState(colClass);
  const symbol = curContext.state.symbol;
  const filterContext = useContext(FilterContext);
  const selectedBrands = filterContext.selectedBrands;
  const selectedPrice = filterContext.selectedPrice;
  const selectedSize = filterContext.selectedSize;
  const [sortBy, setSortBy] = useState("AscOrder");
  const [layout, setLayout] = useState(layoutList);
  const [loading, setLoading] = useState(true);
  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [visibleCount, setVisibleCount] = useState(limit);
  const categoryId = router.query.category;

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const [inv, cats] = await Promise.all([
        fetchInventory(),
        fetchCategories(),
      ]);
      if (!mounted) return;
      setAllProducts(inv.data || []);
      setCategories(cats.data || []);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    setVisibleCount(limit);
  }, [limit, sortBy, selectedBrands, selectedPrice, selectedSize, categoryId]);

  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    const filterIds = getCategoryFilterIds(categories, categoryId);
    if (filterIds) {
      list = list.filter((p) => productMatchesCategoryFilter(p, filterIds));
    }

    if (selectedBrands?.length) {
      list = list.filter((p) =>
        selectedBrands.some(
          (b) =>
            String(p.brand).toLowerCase() === String(b).toLowerCase() ||
            String(p.brandId).toLowerCase() === String(b).toLowerCase()
        )
      );
    }

    if (selectedSize?.length) {
      list = list.filter((p) =>
        p.variants?.some((v) => selectedSize.includes(v.size))
      );
    }

    if (selectedPrice) {
      list = list.filter((p) => {
        const unit = getUnitPrice(p);
        return unit >= selectedPrice.min && unit <= selectedPrice.max;
      });
    }

    switch (sortBy) {
      case "HighToLow":
        list.sort((a, b) => getUnitPrice(b) - getUnitPrice(a));
        break;
      case "LowToHigh":
        list.sort((a, b) => getUnitPrice(a) - getUnitPrice(b));
        break;
      case "DescOrder":
        list.sort((a, b) => String(b.title).localeCompare(String(a.title)));
        break;
      case "Newest":
        list = list.filter((p) => p.new).concat(list.filter((p) => !p.new));
        break;
      default:
        list.sort((a, b) => String(a.title).localeCompare(String(b.title)));
    }

    return list;
  }, [
    allProducts,
    categories,
    selectedBrands,
    selectedPrice,
    selectedSize,
    sortBy,
    categoryId,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const removeBrand = (val) => {
    const temp = [...selectedBrands];
    temp.splice(selectedBrands.indexOf(val), 1);
    filterContext.setSelectedBrands(temp);
  };

  const removeSize = (val) => {
    const temp = [...selectedSize];
    temp.splice(selectedSize.indexOf(val), 1);
    filterContext.setSelectedSize(temp);
  };

  return (
    <Col className="collection-content">
      <div className="page-main-content">
        <Row>
          <Col sm="12">
            <div className="top-banner-wrapper">
              <a href={null}>
                <Media
                  src={SHOP_BANNER}
                  className="img-fluid blur-up lazyload"
                  alt="Men's Fashion"
                />
              </a>
              <div className="top-banner-content small-section">
                <h4>Men&apos;s Fashion</h4>
                <h5>Dressify — shop the latest men&apos;s collection</h5>
                <p>
                  Browse men&apos;s products from our inventory. New items appear
                  here when marked online in the admin panel.
                </p>
              </div>
            </div>
            <Row>
              <Col xs="12">
                <ul className="product-filter-tags">
                  {selectedBrands.map((brand, i) => (
                    <li key={i}>
                      <a href={null} className="filter_tag">
                        {brand}
                        <i
                          className="fa fa-close"
                          onClick={() => removeBrand(brand)}
                        ></i>
                      </a>
                    </li>
                  ))}
                  {selectedSize.map((size, i) => (
                    <li key={i}>
                      <a href={null} className="filter_tag">
                        {size}
                        <i
                          className="fa fa-close"
                          onClick={() => removeSize(size)}
                        ></i>
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href={null} className="filter_tag">
                      price: {selectedPrice.min}- {selectedPrice.max}
                    </a>
                  </li>
                </ul>
              </Col>
            </Row>
            <div className="collection-product-wrapper">
              <div className="product-top-filter">
                {!noSidebar ? (
                  <Row>
                    <Col xl="12">
                      <div
                        className="filter-main-btn"
                        onClick={() => openSidebar()}
                      >
                        <span className="filter-btn btn btn-theme">
                          <i className="fa fa-filter" aria-hidden="true"></i>{" "}
                          Filter
                        </span>
                      </div>
                    </Col>
                  </Row>
                ) : (
                  ""
                )}
                <Row>
                  <Col>
                    <div className="product-filter-content">
                      <div className="search-count">
                        <h5>
                          {loading
                            ? "loading"
                            : `Showing Products 1-${visibleProducts.length} of ${filteredProducts.length}`}{" "}
                          Result
                        </h5>
                      </div>
                      <div className="collection-view">
                        <ul>
                          <li>
                            <i
                              className="fa fa-th grid-layout-view"
                              onClick={() => {
                                setLayout("");
                                setGrid("col-lg-3");
                              }}
                            ></i>
                          </li>
                          <li>
                            <i
                              className="fa fa-list-ul list-layout-view"
                              onClick={() => {
                                setLayout("list-view");
                                setGrid("col-lg-12");
                              }}
                            ></i>
                          </li>
                        </ul>
                      </div>
                      <div
                        className="collection-grid-view"
                        style={
                          layout === "list-view"
                            ? { visibility: "hidden" }
                            : { visibility: "visible" }
                        }
                      >
                        <ul>
                          <li>
                            <Media
                              src={`/assets/images/icon/2.png`}
                              alt=""
                              className="product-2-layout-view"
                              onClick={() => setGrid("col-lg-6")}
                            />
                          </li>
                          <li>
                            <Media
                              src={`/assets/images/icon/3.png`}
                              alt=""
                              className="product-3-layout-view"
                              onClick={() => setGrid("col-lg-4")}
                            />
                          </li>
                          <li>
                            <Media
                              src={`/assets/images/icon/4.png`}
                              alt=""
                              className="product-4-layout-view"
                              onClick={() => setGrid("col-lg-3")}
                            />
                          </li>
                          <li>
                            <Media
                              src={`/assets/images/icon/6.png`}
                              alt=""
                              className="product-6-layout-view"
                              onClick={() => setGrid("col-lg-2")}
                            />
                          </li>
                        </ul>
                      </div>
                      <div className="product-page-per-view">
                        <select
                          onChange={(e) => setLimit(parseInt(e.target.value, 10))}
                        >
                          <option value="10">10 Products Per Page</option>
                          <option value="15">15 Products Per Page</option>
                          <option value="20">20 Products Per Page</option>
                        </select>
                      </div>
                      <div className="product-page-filter">
                        <select onChange={(e) => setSortBy(e.target.value)}>
                          <option value="AscOrder">Sorting items</option>
                          <option value="HighToLow">High To Low</option>
                          <option value="LowToHigh">Low To High</option>
                          <option value="Newest">Newest</option>
                          <option value="AscOrder">Asc Order</option>
                          <option value="DescOrder">Desc Order</option>
                        </select>
                      </div>
                    </div>
                  </Col>
                </Row>
              </div>
              <div className={`product-wrapper-grid ${layout}`}>
                <Row>
                  {loading ? (
                    <div className="row mx-0 margin-default mt-4">
                      <div className="col-xl-3 col-lg-4 col-6">
                        <PostLoader />
                      </div>
                      <div className="col-xl-3 col-lg-4 col-6">
                        <PostLoader />
                      </div>
                      <div className="col-xl-3 col-lg-4 col-6">
                        <PostLoader />
                      </div>
                      <div className="col-xl-3 col-lg-4 col-6">
                        <PostLoader />
                      </div>
                    </div>
                  ) : visibleProducts.length === 0 ? (
                    <Col xs="12">
                      <div className="col-sm-12 empty-cart-cls text-center">
                        <img
                          src={`/assets/images/empty-search.jpg`}
                          className="img-fluid mb-4 mx-auto"
                          alt=""
                        />
                        <h3>
                          <strong>No Products Found</strong>
                        </h3>
                        <h4>
                          Add products from admin and set onlineStatus = true.
                        </h4>
                      </div>
                    </Col>
                  ) : (
                    visibleProducts.map((product, i) => (
                      <div className={grid} key={product.id || i}>
                        <div className="product">
                          <div>
                            <ProductItem
                              des={true}
                              product={product}
                              symbol={symbol}
                              cartClass="cart-info cart-wrap"
                              addCompare={() =>
                                compareContext.addToCompare(product)
                              }
                              addWishlist={() =>
                                wishlistContext.addToWish(product)
                              }
                              addCart={() =>
                                cartContext.addToCart(product, quantity)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </Row>
              </div>
              <div className="section-t-space">
                <div className="text-center">
                  <Row>
                    <Col xl="12" md="12" sm="12">
                      {hasMore && (
                        <Button
                          className="load-more"
                          onClick={() =>
                            setVisibleCount((c) => c + limit)
                          }
                        >
                          Load More
                        </Button>
                      )}
                    </Col>
                  </Row>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </Col>
  );
};

export default ProductList;
