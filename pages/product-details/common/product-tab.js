import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  TabContent,
  TabPane,
  Nav,
  NavItem,
  NavLink,
  Form,
  Input,
  Button,
} from "reactstrap";
import {
  getProductReviews,
  submitReview,
} from "../../../helpers/firebase/reviewService";
import { toast } from "react-toastify";

const ProductTab = ({ product }) => {
  const [activeTab, setActiveTab] = useState("1");
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    rating: 5,
    reviewTitle: "",
    reviewText: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!product?.id) return;
      const result = await getProductReviews(product.id);
      if (mounted && result.success) setReviews(result.data || []);
    })();
    return () => {
      mounted = false;
    };
  }, [product?.id]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitReview = async (e) => {
    e.preventDefault();
    if (!product?.id) return;
    if (!form.customerName || !form.customerEmail || !form.reviewText) {
      toast.error("Please fill name, email and review");
      return;
    }
    setSubmitting(true);
    const result = await submitReview({
      ...form,
      productId: product.id,
      productName: product.title,
    });
    setSubmitting(false);
    if (result.success) {
      toast.success("Review submitted");
      setForm({
        customerName: "",
        customerEmail: "",
        rating: 5,
        reviewTitle: "",
        reviewText: "",
      });
    } else {
      toast.error(result.error || "Failed to submit review");
    }
  };

  return (
    <section className="tab-product m-0">
      <Container>
        <Row>
          <Col sm="12" lg="12">
            <Row className="product-page-main m-0">
              <Nav tabs className="nav-material">
                <NavItem className="nav nav-tabs" id="myTab" role="tablist">
                  <NavLink
                    className={activeTab === "1" ? "active" : ""}
                    onClick={() => setActiveTab("1")}
                  >
                    Description
                  </NavLink>
                </NavItem>
                <NavItem className="nav nav-tabs" id="myTab" role="tablist">
                  <NavLink
                    className={activeTab === "2" ? "active" : ""}
                    onClick={() => setActiveTab("2")}
                  >
                    Care Guide
                  </NavLink>
                </NavItem>
                <NavItem className="nav nav-tabs" id="myTab" role="tablist">
                  <NavLink
                    className={activeTab === "3" ? "active" : ""}
                    onClick={() => setActiveTab("3")}
                  >
                    Reviews
                  </NavLink>
                </NavItem>
                <NavItem className="nav nav-tabs" id="myTab" role="tablist">
                  <NavLink
                    className={activeTab === "4" ? "active" : ""}
                    onClick={() => setActiveTab("4")}
                  >
                    Write Review
                  </NavLink>
                </NavItem>
              </Nav>
              <TabContent activeTab={activeTab} className="nav-material">
                <TabPane tabId="1">
                  <p className="mb-0 pb-0">
                    {product?.description || "No description available."}
                  </p>
                </TabPane>
                <TabPane tabId="2">
                  <p className="mb-0 pb-0">
                    {product?.careGuide || "No care guide available."}
                  </p>
                </TabPane>
                <TabPane tabId="3">
                  {reviews.length === 0 ? (
                    <p className="mb-0 pb-0">No approved reviews yet.</p>
                  ) : (
                    reviews.map((review) => (
                      <div key={review.id} className="mb-3">
                        <h6>
                          {review.reviewTitle || "Review"} — {review.rating}/5
                        </h6>
                        <p className="mb-1">{review.reviewText}</p>
                        <small>
                          by {review.customerName}
                        </small>
                      </div>
                    ))
                  )}
                </TabPane>
                <TabPane tabId="4">
                  <Form onSubmit={onSubmitReview}>
                    <Row>
                      <Col md="6" className="mb-2">
                        <Input
                          name="customerName"
                          placeholder="Your name"
                          value={form.customerName}
                          onChange={onChange}
                        />
                      </Col>
                      <Col md="6" className="mb-2">
                        <Input
                          name="customerEmail"
                          type="email"
                          placeholder="Your email"
                          value={form.customerEmail}
                          onChange={onChange}
                        />
                      </Col>
                      <Col md="6" className="mb-2">
                        <Input
                          type="select"
                          name="rating"
                          value={form.rating}
                          onChange={onChange}
                        >
                          <option value={5}>5 Stars</option>
                          <option value={4}>4 Stars</option>
                          <option value={3}>3 Stars</option>
                          <option value={2}>2 Stars</option>
                          <option value={1}>1 Star</option>
                        </Input>
                      </Col>
                      <Col md="6" className="mb-2">
                        <Input
                          name="reviewTitle"
                          placeholder="Review title"
                          value={form.reviewTitle}
                          onChange={onChange}
                        />
                      </Col>
                      <Col md="12" className="mb-2">
                        <Input
                          type="textarea"
                          name="reviewText"
                          placeholder="Write your review"
                          value={form.reviewText}
                          onChange={onChange}
                        />
                      </Col>
                      <Col md="12">
                        <Button
                          type="submit"
                          className="btn btn-solid"
                          disabled={submitting}
                        >
                          {submitting ? "Submitting..." : "Submit Review"}
                        </Button>
                      </Col>
                    </Row>
                  </Form>
                </TabPane>
              </TabContent>
            </Row>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default ProductTab;
