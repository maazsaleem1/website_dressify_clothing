import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { optimizeImageUrl } from "./format";

const PLACEHOLDER = "/assets/images/product-placeholder.svg";

export default function CartAddedPopup() {
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [item, setItem] = useState(null);

  const close = useCallback(() => {
    setVisible(false);
    window.setTimeout(() => {
      setOpen(false);
      setItem(null);
    }, 280);
  }, []);

  useEffect(() => {
    const onAdded = (e) => {
      const detail = e?.detail || {};
      setItem({
        title: detail.title || detail.productName || "Item",
        imageUrl: detail.imageUrl || "",
        size: detail.size || "",
        color: detail.color || "",
        qty: detail.qty || 1,
      });
      setOpen(true);
      requestAnimationFrame(() => setVisible(true));
    };

    window.addEventListener("dressify:added-to-bag", onAdded);
    return () => window.removeEventListener("dressify:added-to-bag", onAdded);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open || !item) return null;

  const img = item.imageUrl
    ? optimizeImageUrl(item.imageUrl, 240)
    : PLACEHOLDER;
  const meta = [
    item.color ? item.color : null,
    item.size && item.size !== "One Size" ? `Size ${item.size}` : null,
    item.qty > 1 ? `Qty ${item.qty}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      className={`df-bag-overlay ${visible ? "is-visible" : ""}`}
      role="presentation"
      onClick={close}
    >
      <div
        className={`df-bag-popup ${visible ? "is-visible" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="df-bag-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="df-bag-popup-close"
          aria-label="Close"
          onClick={close}
        >
          <span className="material-symbols-outlined" aria-hidden>
            close
          </span>
        </button>

        <div className="df-bag-popup-check" aria-hidden>
          <span className="material-symbols-outlined">check</span>
        </div>

        <p id="df-bag-popup-title" className="df-bag-popup-eyebrow">
          Added to your bag
        </p>

        <div className="df-bag-popup-item">
          <img
            src={img}
            alt=""
            width={88}
            height={110}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PLACEHOLDER;
            }}
          />
          <div>
            <strong>{item.title}</strong>
            {meta ? <span>{meta}</span> : null}
          </div>
        </div>

        <div className="df-bag-popup-actions">
          <Link
            href="/cart"
            className="df-btn df-btn-pill"
            onClick={close}
          >
            Open shopping bag
          </Link>
          <button
            type="button"
            className="df-btn df-btn-pill df-btn-outline"
            onClick={close}
          >
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  );
}
