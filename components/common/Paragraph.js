import React from "react";
import { Container, Row, Col } from "reactstrap";

const Paragraph = ({ title, inner, line, hrClass }) => {
  return (
    <>
      <div className={title}>
        <h4>from our store</h4>
        <h2 className={inner}>Dressify collection</h2>
        {line ? (
          <div className="line"></div>
        ) : hrClass ? (
          <hr role="tournament6"></hr>
        ) : (
          ""
        )}
      </div>
      <Container>
        <Row>
          <Col lg="6" className="m-auto">
            <div className="product-para">
              <p className="text-center">
                Discover the latest styles from Dressify. Products update in
                real time from our inventory — shop what is live online now.
              </p>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Paragraph;
