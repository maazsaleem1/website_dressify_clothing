import React, { useContext, useEffect, useState } from "react";
import Slider from "react-slick";
import ProductItems from "../product-box/ProductBox1";
import { Row, Col, Container } from "reactstrap";
import CartContext from "../../../helpers/cart";
import { WishlistContext } from "../../../helpers/wishlist/WishlistContext";
import PostLoader from "../PostLoader";
import { CompareContext } from "../../../helpers/Compare/CompareContext";
import { fetchInventory } from "../../../helpers/firebase/inventoryService";

const TopCollection = ({
  type,
  title,
  subtitle,
  designClass,
  noSlider,
  cartClass,
  productSlider,
  titleClass,
  noTitle,
  innerClass,
  inner,
  backImage,
}) => {
  const context = useContext(CartContext);
  const contextWishlist = useContext(WishlistContext);
  const comapreList = useContext(CompareContext);
  const quantity = context.quantity;
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  // Multikart passes noSlider as string "false"/"true" — treat carefully
  const showAsSlider = noSlider === true || noSlider === "true";

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const result = await fetchInventory();
      if (!mounted) return;
      let list = result.data || [];
      if (type) {
        list = list.filter(
          (p) => !p.type || p.type === type || type === "fashion"
        );
      }
      setItems(list.slice(0, 8));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [type]);

  const sliderSettings = {
    ...(productSlider || {}),
    slidesToShow: Math.min(4, Math.max(items.length, 1)),
    slidesToScroll: Math.min(4, Math.max(items.length, 1)),
    infinite: items.length > 4,
    responsive: [
      {
        breakpoint: 1200,
        settings: {
          slidesToShow: Math.min(3, Math.max(items.length, 1)),
          slidesToScroll: Math.min(3, Math.max(items.length, 1)),
        },
      },
      {
        breakpoint: 991,
        settings: {
          slidesToShow: Math.min(2, Math.max(items.length, 1)),
          slidesToScroll: Math.min(2, Math.max(items.length, 1)),
        },
      },
      {
        breakpoint: 767,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };

  const productCard = (product, i) => (
    <ProductItems
      key={product.id || i}
      product={product}
      title={title}
      addWishlist={() => contextWishlist.addToWish(product)}
      addCart={() => context.addToCart(product, quantity)}
      addCompare={() => comapreList.addToCompare(product)}
      cartClass={cartClass}
      backImage={backImage}
    />
  );

  return (
    <>
      <section className={designClass}>
        {showAsSlider ? (
          <Container>
            <Row>
              <Col>
                {noTitle === "null" ? (
                  ""
                ) : (
                  <div className={innerClass}>
                    {subtitle ? <h4>{subtitle}</h4> : ""}
                    <h2 className={inner}>{title}</h2>
                    {titleClass ? (
                      <hr role="tournament6" />
                    ) : (
                      <div className="line">
                        <span></span>
                      </div>
                    )}
                  </div>
                )}

                {loading ? (
                  <div className="row mx-0 margin-default">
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
                ) : (
                  <Slider {...sliderSettings} className="product-m no-arrow">
                    {items.map((product, i) => (
                      <div key={product.id || i}>{productCard(product, i)}</div>
                    ))}
                  </Slider>
                )}
              </Col>
            </Row>
          </Container>
        ) : (
          <>
            {noTitle !== "null" && title ? (
              <div className="title1 section-t-space">
                <h4>{subtitle}</h4>
                <h2 className="title-inner1">{title}</h2>
                <hr role="tournament6" />
              </div>
            ) : (
              ""
            )}
            <Container>
              <Row className="margin-default">
                {loading ? (
                  <>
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
                  </>
                ) : (
                  items.map((product, index) => (
                    <Col xl="3" lg="4" sm="6" key={product.id || index}>
                      {productCard(product, index)}
                    </Col>
                  ))
                )}
              </Row>
            </Container>
          </>
        )}
      </section>
    </>
  );
};

export default TopCollection;
