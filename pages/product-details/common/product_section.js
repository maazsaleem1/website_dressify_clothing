import React, { useContext, useEffect, useState } from "react";
import { Container, Row, Col, Media, Modal, ModalBody } from "reactstrap";
import { CurrencyContext } from "../../../helpers/Currency/CurrencyContext";
import CartContext from "../../../helpers/cart";
import { WishlistContext } from "../../../helpers/wishlist/WishlistContext";
import { CompareContext } from "../../../helpers/Compare/CompareContext";
import { useRouter } from "next/router";
import { fetchInventory } from "../../../helpers/firebase/inventoryService";
import { getUnitPrice } from "../../../helpers/firebase/mapProduct";

const ProductSection = ({ excludeId }) => {
  const router = useRouter();
  const curContext = useContext(CurrencyContext);
  const wishlistContext = useContext(WishlistContext);
  const compareContext = useContext(CompareContext);
  const symbol = curContext.state.symbol;
  const currency = curContext.state;
  const cartCtx = useContext(CartContext);
  const addToCart = cartCtx.addToCart;
  const quantity = cartCtx.quantity;
  const plusQty = cartCtx.plusQty;
  const minusQty = cartCtx.minusQty;
  const setQuantity = cartCtx.setQuantity;
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const toggle = () => setModal(!modal);

  const currentId = excludeId || router.query.id;

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const result = await fetchInventory();
      if (!mounted) return;

      const all = result.data || [];
      const current = all.find((p) => String(p.id) === String(currentId));

      let list = all.filter((p) => String(p.id) !== String(currentId));

      // Same category pehle (categoryId / category name)
      if (current?.categoryId) {
        const sameCategory = list.filter(
          (p) => String(p.categoryId) === String(current.categoryId)
        );
        if (sameCategory.length) {
          list = sameCategory;
        } else if (current.category) {
          const byName = list.filter(
            (p) =>
              String(p.category).toLowerCase() ===
              String(current.category).toLowerCase()
          );
          if (byName.length) list = byName;
        }
      } else if (current?.category) {
        const byName = list.filter(
          (p) =>
            String(p.category).toLowerCase() ===
            String(current.category).toLowerCase()
        );
        if (byName.length) list = byName;
      }

      setProducts(list.slice(0, 6));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [currentId]);

  const changeQty = (e) => {
    setQuantity(parseInt(e.target.value, 10));
  };

  const clickProductDetail = (product) => {
    router.push(`/product-details/${product.id}`);
  };

  const getSelectedProduct = (item) => {
    setSelectedProduct(item);
    toggle();
  };

  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section className="section-b-space ratio_asos">
      <Container>
        <Row>
          <Col className="product-related">
            <h2>related products</h2>
          </Col>
        </Row>
        <Row className="search-product">
          {loading ? (
            "loading"
          ) : (
            products.map((product, index) => {
              const unit = getUnitPrice(product);
              const img = product.images?.[0]?.src;
              const backImg =
                product.images?.[1]?.src &&
                product.images[1].src !== img
                  ? product.images[1].src
                  : null;

              return (
                <Col xl="2" md="4" sm="6" key={product.id || index}>
                  <div className="product-box">
                    <div className="img-wrapper">
                      <div className="front">
                        <a href={null}>
                          <Media
                            onClick={() => clickProductDetail(product)}
                            src={img}
                            className="img-fluid blur-up lazyload bg-img"
                            alt={product.title}
                          />
                        </a>
                      </div>
                      {backImg ? (
                        <div className="back">
                          <a href={null}>
                            <Media
                              onClick={() => clickProductDetail(product)}
                              src={backImg}
                              className="img-fluid blur-up lazyload bg-img"
                              alt=""
                            />
                          </a>
                        </div>
                      ) : null}
                      <div className="cart-info cart-wrap">
                        <button
                          title="Add to cart"
                          onClick={() => addToCart(product, quantity)}
                        >
                          <i className="fa fa-shopping-cart"></i>
                        </button>
                        <a
                          href="#"
                          onClick={() => wishlistContext.addToWish(product)}
                          title="Add to Wishlist"
                        >
                          <i className="fa fa-heart" aria-hidden="true"></i>
                        </a>
                        <a
                          href="#"
                          onClick={() => getSelectedProduct(product)}
                          title="Quick View"
                        >
                          <i className="fa fa-search" aria-hidden="true"></i>
                        </a>
                        <a
                          href="#"
                          onClick={() => compareContext.addToCompare(product)}
                          title="Compare"
                        >
                          <i className="fa fa-refresh" aria-hidden="true"></i>
                        </a>
                      </div>
                    </div>
                    <div className="product-detail">
                      <div className="rating">
                        <i className="fa fa-star"></i>{" "}
                        <i className="fa fa-star"></i>{" "}
                        <i className="fa fa-star"></i>{" "}
                        <i className="fa fa-star"></i>{" "}
                        <i className="fa fa-star"></i>
                      </div>
                      <a href={null} onClick={() => clickProductDetail(product)}>
                        <h6>{product.title}</h6>
                      </a>
                      <h4>
                        {symbol}
                        {unit.toFixed(2)}
                        {product.discount > 0 ? (
                          <del>
                            <span className="money">
                              {symbol}
                              {Number(product.price).toFixed(2)}
                            </span>
                          </del>
                        ) : null}
                      </h4>
                    </div>
                  </div>
                </Col>
              );
            })
          )}
        </Row>
        {selectedProduct ? (
          <Modal
            isOpen={modal}
            toggle={toggle}
            className="modal-lg quickview-modal"
            centered
          >
            <ModalBody>
              <Row>
                <Col lg="6" xs="12">
                  <div className="quick-view-img">
                    <Media
                      src={selectedProduct.images?.[0]?.src}
                      alt=""
                      className="img-fluid"
                    />
                  </div>
                </Col>
                <Col lg="6" className="rtl-text">
                  <div className="product-right">
                    <h2>{selectedProduct.title}</h2>
                    <h3>
                      {currency.symbol}
                      {getUnitPrice(selectedProduct).toFixed(2)}
                    </h3>
                    <div className="border-product">
                      <h6 className="product-title">product details</h6>
                      <p>{selectedProduct.description}</p>
                    </div>
                    <div className="product-description border-product">
                      <h6 className="product-title">quantity</h6>
                      <div className="qty-box">
                        <div className="input-group">
                          <span className="input-group-prepend">
                            <button
                              type="button"
                              className="btn quantity-left-minus"
                              onClick={minusQty}
                            >
                              <i className="fa fa-angle-left"></i>
                            </button>
                          </span>
                          <input
                            type="text"
                            name="quantity"
                            value={quantity}
                            onChange={changeQty}
                            className="form-control input-number"
                          />
                          <span className="input-group-prepend">
                            <button
                              type="button"
                              className="btn quantity-right-plus"
                              onClick={() => plusQty(selectedProduct)}
                            >
                              <i className="fa fa-angle-right"></i>
                            </button>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="product-buttons">
                      <button
                        className="btn btn-solid"
                        onClick={() => addToCart(selectedProduct, quantity)}
                      >
                        add to cart
                      </button>
                      <button
                        className="btn btn-solid"
                        onClick={() => clickProductDetail(selectedProduct)}
                      >
                        View detail
                      </button>
                    </div>
                  </div>
                </Col>
              </Row>
            </ModalBody>
          </Modal>
        ) : null}
      </Container>
    </section>
  );
};

export default ProductSection;
