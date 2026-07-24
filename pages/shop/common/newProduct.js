import React, { useContext, useEffect, useState } from "react";
import { Media } from "reactstrap";
import Slider from "react-slick";
import Link from "next/link";
import { CurrencyContext } from "../../../helpers/Currency/CurrencyContext";
import { fetchInventory } from "../../../helpers/firebase/inventoryService";
import { getUnitPrice } from "../../../helpers/firebase/mapProduct";

const NewProduct = () => {
  const CurContect = useContext(CurrencyContext);
  const symbol = CurContect.state.symbol;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const result = await fetchInventory();
      if (!mounted) return;
      const list = (result.data || []).filter((p) => p.new);
      setProducts((list.length ? list : result.data || []).slice(0, 6));
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const chunked = [];
  for (let i = 0; i < products.length; i += 3) {
    chunked.push(products.slice(i, i + 3));
  }

  return (
    <div className="theme-card">
      <h5 className="title-border">new product</h5>
      <Slider className="offer-slider slide-1">
        {loading ? (
          <div>loading</div>
        ) : (
          chunked.map((group, gi) => (
            <div key={gi}>
              {group.map((product, index) => (
                <div className="media" key={product.id || index}>
                  <Link href={`/product-details/${product.id}`}>
                    <Media
                      className="img-fluid blur-up lazyload"
                      src={product.images[0].src}
                      alt={product.images[0].alt}
                    />
                  </Link>
                  <div className="media-body align-self-center">
                    <div className="rating">
                      <i className="fa fa-star"></i>{" "}
                      <i className="fa fa-star"></i>{" "}
                      <i className="fa fa-star"></i>{" "}
                      <i className="fa fa-star"></i>{" "}
                      <i className="fa fa-star"></i>
                    </div>
                    <Link href={`/product-details/${product.id}`}>
                      <h6>{product.title}</h6>
                    </Link>
                    <h4>
                      {symbol}
                      {getUnitPrice(product)}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </Slider>
    </div>
  );
};

export default NewProduct;
