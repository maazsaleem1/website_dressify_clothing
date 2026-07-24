import React, { useState, useEffect } from "react";
import ProductTab from "../common/product-tab";
import Service from "../common/service";
import NewProduct from "../../shop/common/newProduct";
import Slider from "react-slick";
import ImageZoom from "../common/image-zoom";
import DetailsWithPrice from "../common/detail-price";
import Filter from "../common/filter";
import { Container, Row, Col, Media } from "reactstrap";
import { fetchProductById } from "../../../helpers/firebase/inventoryService";

const LeftSidebarPage = ({ pathId }) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const products = {
    slidesToShow: 1,
    slidesToScroll: 1,
    dots: false,
    arrows: true,
    fade: true,
  };

  const sliderNav = {
    slidesToShow: product?.images?.length || 1,
    slidesToScroll: 1,
    arrows: false,
    dots: false,
    adaptiveHeight: true,
    focusOnSelect: true,
  };

  const [nav1, setNav1] = useState(null);
  const [nav2, setNav2] = useState(null);
  const [slider1, setSlider1] = useState(null);
  const [slider2, setSlider2] = useState(null);

  useEffect(() => {
    setNav1(slider1);
    setNav2(slider2);
  }, [slider1, slider2]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!pathId) return;
      const rawId = String(pathId);
      setLoading(true);
      let result = await fetchProductById(rawId);
      // legacy Multikart urls: "123-ProductTitle"
      if (!result.success && /^\d+-/.test(rawId)) {
        result = await fetchProductById(rawId.split("-")[0]);
      }
      if (!mounted) return;
      if (result.success) {
        setProduct(result.data);
        setError(null);
      } else {
        setProduct(null);
        setError(result.error || "Product not found");
      }
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [pathId]);

  const filterClick = () => {
    document.getElementById("filter").style.left = "-15px";
  };

  const changeColorVar = (img_id) => {
    slider2?.slickGoTo?.(img_id);
  };

  return (
    <section className="">
      <div className="collection-wrapper">
        <Container>
          <Row>
            <Col sm="3" className="collection-filter" id="filter">
              <Filter />
              <Service />
              <NewProduct />
            </Col>
            <Col lg="9" sm="12" xs="12">
              <Container fluid={true}>
                <Row>
                  <Col xl="12" className="filter-col">
                    <div className="filter-main-btn mb-2">
                      <span onClick={filterClick} className="filter-btn">
                        <i className="fa fa-filter" aria-hidden="true"></i> filter
                      </span>
                    </div>
                  </Col>
                </Row>
                {loading ? (
                  "loading"
                ) : error || !product ? (
                  <div className="text-center p-5">
                    <h4>{error || "Product not found"}</h4>
                  </div>
                ) : (
                  <Row>
                    <Col lg="6" className="product-thumbnail">
                      <Slider
                        {...products}
                        asNavFor={nav2}
                        ref={(slider) => setSlider1(slider)}
                        className="product-slick"
                      >
                        {product.images.map((vari, index) => (
                          <div key={index}>
                            <ImageZoom image={vari} />
                          </div>
                        ))}
                      </Slider>
                      {product.images.length > 1 && (
                        <Slider
                          className="slider-nav"
                          {...sliderNav}
                          asNavFor={nav1}
                          ref={(slider) => setSlider2(slider)}
                        >
                          {product.images.map((item, i) => (
                            <div key={i}>
                              <Media
                                src={item.src}
                                alt={item.alt}
                                className="img-fluid"
                              />
                            </div>
                          ))}
                        </Slider>
                      )}
                    </Col>
                    <Col lg="6" className="rtl-text product-ps">
                      <DetailsWithPrice
                        item={product}
                        changeColorVar={changeColorVar}
                      />
                    </Col>
                  </Row>
                )}
              </Container>
              <ProductTab product={product} />
            </Col>
          </Row>
        </Container>
      </div>
    </section>
  );
};

export default LeftSidebarPage;
