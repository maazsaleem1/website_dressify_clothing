import React, { useState, useContext, useEffect } from "react";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import ProductItem from "../product-box/ProductBox1";
import CartContext from "../../../helpers/cart/index";
import { Container, Row, Col, Media } from "reactstrap";
import { WishlistContext } from "../../../helpers/wishlist/WishlistContext";
import PostLoader from "../PostLoader";
import { CompareContext } from "../../../helpers/Compare/CompareContext";
import { CurrencyContext } from "../../../helpers/Currency/CurrencyContext";
import emptySearch from "../../../public/assets/images/empty-search.jpg";
import { fetchInventory } from "../../../helpers/firebase/inventoryService";

const TabContent = ({
  items,
  loading,
  cartClass,
  backImage,
}) => {
  const context = useContext(CartContext);
  const wishListContext = useContext(WishlistContext);
  const compareContext = useContext(CompareContext);
  const curContext = useContext(CurrencyContext);
  const currency = curContext.state;
  const quantity = context.quantity;

  return (
    <Row className="no-slider">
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
      ) : !items.length ? (
        <Col xs="12">
          <div className="col-sm-12 empty-cart-cls text-center">
            <Media
              src={emptySearch}
              className="img-fluid mb-4 mx-auto"
              alt=""
            />
            <h3>
              <strong>No Products Found</strong>
            </h3>
            <h4>Add products from the admin panel to see them here.</h4>
          </div>
        </Col>
      ) : (
        items.map((product, i) => (
          <ProductItem
            key={product.id || i}
            product={product}
            symbol={currency.symbol}
            addCompare={() => compareContext.addToCompare(product)}
            addCart={() => context.addToCart(product, quantity)}
            addWishlist={() => wishListContext.addToWish(product)}
            cartClass={cartClass}
            backImage={backImage}
          />
        ))
      )}
    </Row>
  );
};

const SpecialProducts = ({
  type,
  fluid,
  designClass,
  cartClass,
  noTitle,
  title,
  inner,
  line,
  hrClass,
  backImage,
}) => {
  const [activeTab, setActiveTab] = useState("new");
  const [loading, setLoading] = useState(true);
  const [allItems, setAllItems] = useState([]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const result = await fetchInventory();
      if (!mounted) return;
      setAllItems(result.data || []);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [type]);

  const getTabItems = () => {
    if (activeTab === "new") {
      return allItems.filter((p) => p.new).slice(0, 8);
    }
    if (activeTab === "sale") {
      return allItems.filter((p) => p.sale || p.discount > 0).slice(0, 8);
    }
    return allItems.slice(0, 8);
  };

  const tabItems = getTabItems();
  // if filter empty, fall back to all so home isn't blank
  const displayItems = tabItems.length ? tabItems : allItems.slice(0, 8);

  return (
    <div>
      <section className={designClass}>
        <Container fluid={fluid}>
          {noTitle ? (
            ""
          ) : (
            <div className={title}>
              <h4>exclusive products</h4>
              <h2 className={inner}>special products</h2>
              {line ? (
                <div className="line"></div>
              ) : hrClass ? (
                <hr role="tournament6"></hr>
              ) : (
                ""
              )}
            </div>
          )}

          <Tabs className="theme-tab">
            <TabList className="tabs tab-title">
              <Tab
                className={activeTab === "new" ? "active" : ""}
                onClick={() => setActiveTab("new")}
              >
                NEW ARRIVAL
              </Tab>
              <Tab
                className={activeTab === "featured" ? "active" : ""}
                onClick={() => setActiveTab("featured")}
              >
                FEATURED
              </Tab>
              <Tab
                className={activeTab === "sale" ? "active" : ""}
                onClick={() => setActiveTab("sale")}
              >
                SPECIAL
              </Tab>
            </TabList>

            <TabPanel>
              <TabContent
                items={displayItems}
                loading={loading}
                cartClass={cartClass}
                backImage={backImage}
              />
            </TabPanel>
            <TabPanel>
              <TabContent
                items={displayItems}
                loading={loading}
                cartClass={cartClass}
                backImage={backImage}
              />
            </TabPanel>
            <TabPanel>
              <TabContent
                items={displayItems}
                loading={loading}
                cartClass={cartClass}
                backImage={backImage}
              />
            </TabPanel>
          </Tabs>
        </Container>
      </section>
    </div>
  );
};

export default SpecialProducts;
