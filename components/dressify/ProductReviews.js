import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  getProductReviews,
  submitReview,
} from "../../helpers/reviewService";

function Stars({ value, onChange, readOnly = false }) {
  const rating = Number(value) || 0;
  return (
    <div className="df-stars" role={readOnly ? "img" : "radiogroup"}>
      {[1, 2, 3, 4, 5].map((n) =>
        readOnly ? (
          <span
            key={n}
            className={`df-star ${n <= rating ? "is-on" : ""}`}
            aria-hidden
          >
            ★
          </span>
        ) : (
          <button
            key={n}
            type="button"
            className={`df-star ${n <= rating ? "is-on" : ""}`}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            onClick={() => onChange?.(n)}
          >
            ★
          </button>
        )
      )}
    </div>
  );
}

export default function ProductReviews({ productId, productName }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    rating: 5,
    reviewTitle: "",
    reviewText: "",
  });

  useEffect(() => {
    if (!productId) return;
    let mounted = true;
    (async () => {
      setLoading(true);
      const result = await getProductReviews(String(productId));
      if (!mounted) return;
      setReviews(result.data || []);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, [productId]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await submitReview({
      productId,
      productName,
      ...form,
    });
    setSubmitting(false);
    if (!result.success) {
      toast.error(result.error || "Could not submit review");
      return;
    }
    toast.success("Thanks — your review will appear after approval");
    setForm({
      customerName: "",
      customerEmail: "",
      rating: 5,
      reviewTitle: "",
      reviewText: "",
    });
  };

  return (
    <section className="df-reviews" aria-label="Reviews">
      <div className="df-reviews-head">
        <h2>Reviews</h2>
        <p>
          {loading
            ? "Loading…"
            : reviews.length
              ? `${reviews.length} approved review${
                  reviews.length === 1 ? "" : "s"
                }`
              : "No reviews yet"}
        </p>
      </div>

      {loading ? (
        <div className="df-reviews-loading">Loading reviews…</div>
      ) : reviews.length > 0 ? (
        <ul className="df-reviews-list">
          {reviews.map((r) => (
            <li key={r.id || r._id || `${r.customerName}-${r.createdAt}`}>
              <div className="df-review-top">
                <strong>{r.customerName || "Customer"}</strong>
                <Stars value={r.rating} readOnly />
              </div>
              {r.reviewTitle ? <h3>{r.reviewTitle}</h3> : null}
              <p>{r.reviewText}</p>
            </li>
          ))}
        </ul>
      ) : null}

      <form className="df-review-form" onSubmit={onSubmit}>
        <h3>Write a review</h3>
        <p className="df-review-form-hint">
          Your review will appear after it has been approved.
        </p>

        <div className="df-field">
          <label>Rating</label>
          <Stars
            value={form.rating}
            onChange={(n) => setForm((prev) => ({ ...prev, rating: n }))}
          />
        </div>

        <div className="df-form-grid">
          <div className="df-field">
            <label htmlFor="customerName">Name</label>
            <input
              id="customerName"
              name="customerName"
              value={form.customerName}
              onChange={onChange}
              required
            />
          </div>
          <div className="df-field">
            <label htmlFor="customerEmail">Email</label>
            <input
              id="customerEmail"
              name="customerEmail"
              type="email"
              value={form.customerEmail}
              onChange={onChange}
              required
            />
          </div>
        </div>

        <div className="df-field">
          <label htmlFor="reviewTitle">Title</label>
          <input
            id="reviewTitle"
            name="reviewTitle"
            value={form.reviewTitle}
            onChange={onChange}
            placeholder="Optional"
          />
        </div>

        <div className="df-field">
          <label htmlFor="reviewText">Review</label>
          <textarea
            id="reviewText"
            name="reviewText"
            rows={4}
            value={form.reviewText}
            onChange={onChange}
            required
          />
        </div>

        <button type="submit" className="df-btn" disabled={submitting}>
          {submitting ? "Sending…" : "Submit review"}
        </button>
      </form>
    </section>
  );
}
