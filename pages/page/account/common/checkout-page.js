import React, { useContext, useState, useEffect } from "react";
import { Container, Form, Row, Col } from "reactstrap";
import CartContext from "../../../../helpers/cart";
import { useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { CurrencyContext } from "../../../../helpers/Currency/CurrencyContext";
import { createOrder } from "../../../../helpers/firebase/orderService";
import { sendOrderConfirmationEmail } from "../../../../helpers/firebase/emailService";
import {
  PAKISTAN_COUNTRY,
  PAKISTAN_STATES,
  getCitiesForState,
} from "../../../../helpers/pakistanLocations";
import { toast } from "react-toastify";

const SHIPPING = 249;

const CheckoutPage = () => {
  const cartContext = useContext(CartContext);
  const cartItems = cartContext.state;
  const cartTotal = cartContext.cartTotal;
  const clearCart = cartContext.clearCart;
  const getOrderItems = cartContext.getOrderItems;
  const curContext = useContext(CurrencyContext);
  const symbol = curContext.state.symbol;
  const [payment, setPayment] = useState("cod");
  const [submitting, setSubmitting] = useState(false);
  const [cities, setCities] = useState([]);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      country: PAKISTAN_COUNTRY,
      state: "",
      city: "",
      pincode: "",
      address: "",
    },
  });
  const router = useRouter();
  const selectedState = watch("state");

  useEffect(() => {
    const list = getCitiesForState(selectedState);
    setCities(list);
    setValue("city", "");
  }, [selectedState, setValue]);

  const checkhandle = (value) => {
    setPayment(value);
  };

  const grandTotal = (cartTotal || 0) + SHIPPING;

  const onSubmit = async (data) => {
    if (!cartItems?.length) {
      toast.error("Your cart is empty");
      return;
    }

    setSubmitting(true);
    try {
      const fullAddress = [
        data.address,
        data.city,
        data.state,
        data.pincode ? `Postal Code: ${data.pincode}` : null,
        PAKISTAN_COUNTRY,
      ]
        .filter(Boolean)
        .join(", ");

      const customerInfo = {
        name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
        email: data.email,
        phone: data.phone,
        address: fullAddress,
        shipping: {
          country: PAKISTAN_COUNTRY,
          state: data.state || "",
          city: data.city || "",
          postalCode: data.pincode || "",
          fullAddress: data.address || "",
        },
        notes: data.notes || "",
      };

      const paymentInfo = {
        method: payment === "easypaisa" ? "EasyPaisa" : "Cash on Delivery",
        status: "Pending",
      };

      const orderItems = getOrderItems ? getOrderItems() : cartItems;
      const costs = { shipping: SHIPPING, tax: 0, total: grandTotal };

      const result = await createOrder(
        orderItems,
        customerInfo,
        paymentInfo,
        costs
      );

      if (!result.success) {
        toast.error(result.error || "Failed to place order");
        return;
      }

      try {
        await sendOrderConfirmationEmail(
          result.data,
          orderItems,
          costs,
          customerInfo
        );
      } catch (e) {
        console.warn("Email failed:", e);
      }

      await clearCart();
      toast.success("Order placed successfully!");
      router.push({
        pathname: "/page/order-success",
        query: {
          orderNumber: result.data.orderNumber,
          orderId: result.data.id,
        },
      });
    } catch (err) {
      console.error(err);
      toast.error("An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section-b-space">
      <Container>
        <div className="checkout-page">
          <div className="checkout-form">
            <Form onSubmit={handleSubmit(onSubmit)}>
              <Row>
                <Col lg="6" sm="12" xs="12">
                  <div className="checkout-title">
                    <h3>Billing Details</h3>
                  </div>
                  <div className="row check-out">
                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">First Name</div>
                      <input
                        type="text"
                        className={`${errors.first_name ? "error_border" : ""}`}
                        {...register("first_name", { required: true })}
                      />
                      <span className="error-message">
                        {errors.first_name && "First name is required"}
                      </span>
                    </div>
                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">Last Name</div>
                      <input
                        type="text"
                        className={`${errors.last_name ? "error_border" : ""}`}
                        {...register("last_name", { required: true })}
                      />
                      <span className="error-message">
                        {errors.last_name && "Last name is required"}
                      </span>
                    </div>
                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">Phone</div>
                      <input
                        type="text"
                        className={`${errors.phone ? "error_border" : ""}`}
                        {...register("phone", { required: true })}
                      />
                      <span className="error-message">
                        {errors.phone && "Phone is required"}
                      </span>
                    </div>
                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">Email Address</div>
                      <input
                        type="text"
                        className={`${errors.email ? "error_border" : ""}`}
                        {...register("email", {
                          required: true,
                          pattern: /^\S+@\S+$/i,
                        })}
                      />
                      <span className="error-message">
                        {errors.email && "Please enter proper email address"}
                      </span>
                    </div>

                    <div className="form-group col-md-12 col-sm-12 col-xs-12">
                      <div className="field-label">Country</div>
                      <select disabled value={PAKISTAN_COUNTRY} readOnly>
                        <option value={PAKISTAN_COUNTRY}>{PAKISTAN_COUNTRY}</option>
                      </select>
                    </div>

                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">State / Province *</div>
                      <select
                        className={`${errors.state ? "error_border" : ""}`}
                        {...register("state", { required: true })}
                      >
                        <option value="">Select state</option>
                        {PAKISTAN_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <span className="error-message">
                        {errors.state && "Please select your state"}
                      </span>
                    </div>

                    <div className="form-group col-md-6 col-sm-6 col-xs-12">
                      <div className="field-label">City *</div>
                      <select
                        className={`${errors.city ? "error_border" : ""}`}
                        disabled={!selectedState}
                        {...register("city", { required: true })}
                      >
                        <option value="">
                          {selectedState ? "Select city" : "Select state first"}
                        </option>
                        {cities.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <span className="error-message">
                        {errors.city && "Please select your city"}
                      </span>
                    </div>

                    <div className="form-group col-md-12 col-sm-12 col-xs-12">
                      <div className="field-label">Full Address *</div>
                      <textarea
                        rows={3}
                        className={`${errors.address ? "error_border" : ""}`}
                        {...register("address", {
                          required: true,
                          minLength: 8,
                        })}
                        placeholder="House / flat no., street, area, landmark"
                      />
                      <span className="error-message">
                        {errors.address && "Please enter your full address"}
                      </span>
                    </div>

                    <div className="form-group col-md-12 col-sm-6 col-xs-12">
                      <div className="field-label">Postal Code (optional)</div>
                      <input
                        type="text"
                        {...register("pincode")}
                        placeholder="e.g. 54000"
                      />
                    </div>

                    <div className="form-group col-md-12">
                      <div className="field-label">Order Notes (optional)</div>
                      <input type="text" {...register("notes")} />
                    </div>
                  </div>
                </Col>
                <Col lg="6" sm="12" xs="12">
                  {cartItems && cartItems.length > 0 ? (
                    <div className="checkout-details">
                      <div className="order-box">
                        <div className="title-box">
                          <div>
                            Product <span>Total</span>
                          </div>
                        </div>
                        <ul className="qty">
                          {cartItems.map((item, index) => (
                            <li key={index}>
                              {item.title} {item.size ? `(${item.size})` : ""} ×{" "}
                              {item.qty}{" "}
                              <span>
                                {symbol}
                                {item.total}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <ul className="sub-total">
                          <li>
                            Subtotal{" "}
                            <span className="count">
                              {symbol}
                              {cartTotal}
                            </span>
                          </li>
                          <li>
                            Shipping{" "}
                            <span className="count">
                              {symbol}
                              {SHIPPING}
                            </span>
                          </li>
                        </ul>
                        <ul className="total">
                          <li>
                            Total{" "}
                            <span className="count">
                              {symbol}
                              {grandTotal}
                            </span>
                          </li>
                        </ul>
                      </div>
                      <div className="payment-box">
                        <div className="upper-box">
                          <div className="payment-options">
                            <ul>
                              <li>
                                <div className="radio-option stripe">
                                  <input
                                    type="radio"
                                    name="payment-group"
                                    id="payment-cod"
                                    defaultChecked={true}
                                    onClick={() => checkhandle("cod")}
                                  />
                                  <label htmlFor="payment-cod">
                                    Cash on Delivery
                                  </label>
                                </div>
                              </li>
                              <li>
                                <div className="radio-option">
                                  <input
                                    type="radio"
                                    name="payment-group"
                                    id="payment-easypaisa"
                                    onClick={() => checkhandle("easypaisa")}
                                  />
                                  <label htmlFor="payment-easypaisa">
                                    EasyPaisa
                                  </label>
                                </div>
                              </li>
                            </ul>
                          </div>
                          {payment === "easypaisa" && (
                            <p className="mt-2">
                              After placing the order, transfer{" "}
                              <strong>
                                {symbol}
                                {grandTotal}
                              </strong>{" "}
                              via EasyPaisa. Our team will confirm your payment.
                            </p>
                          )}
                        </div>
                        {cartTotal !== 0 ? (
                          <div className="text-end">
                            <button
                              type="submit"
                              className="btn-solid btn"
                              disabled={submitting}
                            >
                              {submitting ? "Placing Order..." : "Place Order"}
                            </button>
                          </div>
                        ) : (
                          ""
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-4">
                      <h4>Your cart is empty</h4>
                    </div>
                  )}
                </Col>
              </Row>
            </Form>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default CheckoutPage;
