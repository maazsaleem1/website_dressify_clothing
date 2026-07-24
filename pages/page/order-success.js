import React, { useContext, useEffect, useState } from "react";
import CommonLayout from "../../components/shop/common-layout";
import { Container, Row, Col, Media } from "reactstrap";
import { useRouter } from "next/router";
import { CurrencyContext } from "../../helpers/Currency/CurrencyContext";

const OrderSuccess = () => {
  const router = useRouter();
  const curContext = useContext(CurrencyContext);
  const symbol = curContext.state.symbol || "Rs. ";
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    if (router.query.orderNumber) {
      setOrderNumber(String(router.query.orderNumber));
    }
  }, [router.query.orderNumber]);

  return (
    <CommonLayout parent="home" title="order success">
      <section className="section-b-space light-layout white-1">
        <Container>
          <Row>
            <Col md="12">
              <div className="success-text">
                <i className="fa fa-check-circle" aria-hidden="true"></i>
                <h2>thank you</h2>
                <p>Your order has been placed successfully and is on the way.</p>
                {orderNumber ? (
                  <p>
                    Order #: <strong>{orderNumber}</strong>
                  </p>
                ) : null}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="section-b-space">
        <Container>
          <Row>
            <Col lg="12">
              <div className="product-order text-center p-4">
                <h3>We&apos;ve received your order</h3>
                <p className="mt-2">
                  A confirmation email has been sent with your order details.
                  All prices are in Pakistani Rupees ({symbol.trim()}).
                </p>
                <a href="/" className="btn btn-solid mt-3">
                  Continue Shopping
                </a>
              </div>
            </Col>
          </Row>
        </Container>
      </section>
    </CommonLayout>
  );
};

export default OrderSuccess;
