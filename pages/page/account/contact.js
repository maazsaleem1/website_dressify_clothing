import React, { useState } from "react";
import CommonLayout from "../../../components/shop/common-layout";
import { Container, Row, Col, Form, Label, Input } from "reactstrap";
import { toast } from "react-toastify";
import { submitContactMessage } from "../../../helpers/firebase/contactService";

const Data = [
  {
    img: "fa-phone",
    title: "Contact us",
    desc1: "+92 334 3092263",
    desc2: "WhatsApp available",
  },
  {
    img: "fa-map-marker",
    title: "ADDRESS",
    desc1: "Dressify Clothing Store",
    desc2: "Pakistan",
  },
  {
    img: "fa-envelope-o",
    title: "Email",
    desc1: "support@dressify.com",
    desc2: "info@dressify.com",
  },
  {
    img: "fa-fax",
    title: "Call",
    desc1: "+92 334 3092263",
    desc2: "Mon–Sat, 10am–7pm",
  },
];

const ContactDetail = ({ img, title, desc1, desc2 }) => {
  return (
    <li>
      <div className="contact-icon">
        <i className={`fa ${img}`} aria-hidden="true"></i>
        <h6>{title}</h6>
      </div>
      <div className="media-body">
        <p>{desc1}</p>
        <p>{desc2}</p>
      </div>
    </li>
  );
};

const Contact = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill name, email and message");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("Please enter a valid email");
      return;
    }

    setSubmitting(true);
    const result = await submitContactMessage(form);
    setSubmitting(false);

    if (result.success) {
      toast.success("Message sent! We will get back to you soon.");
      setForm({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        message: "",
      });
    } else {
      toast.error(result.error || "Failed to send message");
    }
  };

  return (
    <CommonLayout parent="home" title="Contact">
      <section className="contact-page section-b-space">
        <Container>
          <Row className="section-b-space">
            <Col lg="7" className="map">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1605.811957341231!2d25.45976406005396!3d36.3940974010114!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1550912388321"
                allowFullScreen
                title="Dressify map"
              ></iframe>
            </Col>
            <Col lg="5">
              <div className="contact-right">
                <ul>
                  {Data.map((data, i) => (
                    <ContactDetail
                      key={i}
                      img={data.img}
                      title={data.title}
                      desc1={data.desc1}
                      desc2={data.desc2}
                    />
                  ))}
                </ul>
              </div>
            </Col>
          </Row>
          <Row>
            <Col sm="12">
              <Form className="theme-form" onSubmit={onSubmit}>
                <Row>
                  <Col md="6">
                    <Label className="form-label" for="firstName">
                      First Name
                    </Label>
                    <Input
                      type="text"
                      className="form-control"
                      id="firstName"
                      name="firstName"
                      placeholder="Enter Your name"
                      value={form.firstName}
                      onChange={onChange}
                      required
                    />
                  </Col>
                  <Col md="6">
                    <Label className="form-label" for="lastName">
                      Last Name
                    </Label>
                    <Input
                      type="text"
                      className="form-control"
                      id="lastName"
                      name="lastName"
                      placeholder="Last name"
                      value={form.lastName}
                      onChange={onChange}
                    />
                  </Col>
                  <Col md="6">
                    <Label className="form-label" for="phone">
                      Phone number
                    </Label>
                    <Input
                      type="text"
                      className="form-control"
                      id="phone"
                      name="phone"
                      placeholder="Enter your number"
                      value={form.phone}
                      onChange={onChange}
                    />
                  </Col>
                  <Col md="6">
                    <Label className="form-label" for="email">
                      Email
                    </Label>
                    <Input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      placeholder="Email"
                      value={form.email}
                      onChange={onChange}
                      required
                    />
                  </Col>
                  <Col md="12">
                    <Label className="form-label" for="message">
                      Write Your Message / Issue
                    </Label>
                    <textarea
                      className="form-control"
                      placeholder="Write Your Message"
                      id="message"
                      name="message"
                      rows="6"
                      value={form.message}
                      onChange={onChange}
                      required
                    ></textarea>
                  </Col>
                  <Col md="12">
                    <button
                      className="btn btn-solid"
                      type="submit"
                      disabled={submitting}
                    >
                      {submitting ? "Sending..." : "Send Your Message"}
                    </button>
                  </Col>
                </Row>
              </Form>
            </Col>
          </Row>
        </Container>
      </section>
    </CommonLayout>
  );
};

export default Contact;
