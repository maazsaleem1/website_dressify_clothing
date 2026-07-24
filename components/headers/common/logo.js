import React, { Fragment } from "react";
import Link from "next/link";

/** Inline SVG — no Multikart / PNG dependency */
const LogoImage = () => {
  return (
    <Fragment>
      <Link href={"/"} className="dressify-logo-link" aria-label="Dressify home">
        <span className="dressify-logo-mark" aria-hidden="true">
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect width="32" height="32" rx="6" fill="#1a1a1a" />
            <path
              d="M8 24V8h6.2c3.4 0 5.5 1.9 5.5 4.7 0 2-1.1 3.4-2.9 4.1L21.5 24h-3.4l-4.1-6.6H11.2V24H8zm3.2-9.4h2.8c1.7 0 2.7-.9 2.7-2.3s-1-2.2-2.7-2.2h-2.8v4.5z"
              fill="#fff"
            />
          </svg>
        </span>
        <span className="dressify-logo-text">Dressify</span>
      </Link>
      <style jsx global>{`
        .dressify-logo-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none !important;
          line-height: 1;
        }
        .dressify-logo-mark {
          display: inline-flex;
          flex-shrink: 0;
        }
        .dressify-logo-text {
          font-family: "Playfair Display", "Times New Roman", Georgia, serif;
          font-size: 1.55rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          color: #222;
          white-space: nowrap;
        }
        body.dark .dressify-logo-text {
          color: #f5f5f5;
        }
        body.dark .dressify-logo-mark svg rect {
          fill: #f5f5f5;
        }
        body.dark .dressify-logo-mark svg path {
          fill: #1a1a1a;
        }
        @media (max-width: 575px) {
          .dressify-logo-text {
            font-size: 1.25rem;
          }
          .dressify-logo-mark svg {
            width: 24px;
            height: 24px;
          }
        }
      `}</style>
    </Fragment>
  );
};

export default LogoImage;
