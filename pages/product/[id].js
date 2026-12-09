import { useContext, useEffect, useMemo, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Link from "next/link";
import CartContext from "../../helpers/cart";
import {
  fetchProductById,
  getCachedProduct,
} from "../../helpers/inventoryService";
import {
  formatPrice,
  productImage,
  optimizeImageUrl,
  salePrice,
  listedPrice,
  PRODUCT_PLACEHOLDER,
} from "../../components/dressify/format";
import ProductReviews from "../../components/dressify/ProductReviews";
import ProductDescription from "../../components/dressify/ProductDescription";
import ProductSizeGuide from "../../components/dressify/ProductSizeGuide";
import {
  productWhatsAppMessage,
  whatsAppUrl,
} from "../../helpers/whatsapp";

const PLACEHOLDER = PRODUCT_PLACEHOLDER;

function pickProductImage(data) {
  const colors = data.colorOptions || [];
  const firstColor =
    colors.find((c) => c.available && !c.disabled) || colors[0];
  const startSrc =
    firstColor?.imageUrl ||
    data.imageUrl ||
    (typeof data.images?.[0] === "string"
      ? data.images[0]
      : data.images?.[0]?.src) ||
    productImage(data, 1000);
  return {
    firstColor,
    mainSrc: optimizeImageUrl(startSrc, 1000),
    firstSize:
      (data.sizeOptions || []).find((o) => o.available && !o.disabled)?.size ||
      "",
  };
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`df-acc ${open ? "is-open" : ""}`}>
      <button
        type="button"
        className="df-acc-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <span className="df-acc-icon" aria-hidden>
          {open ? "−" : "+"}
        </span>
      </button>
      <div className="df-acc-panel">
        <div className="df-acc-panel-inner">{children}</div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  const router = useRouter();
  const { id } = router.query;
  const cart = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [mainSrc, setMainSrc] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [sizeHint, setSizeHint] = useState(false);
  const [imgKey, setImgKey] = useState(0);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setError("");
    setAdded(false);

    const applyProduct = (data) => {
      if (!data || !mounted) return;
      setProduct(data);
      const picked = pickProductImage(data);
      setSize(picked.firstSize);
      setColor(picked.firstColor?.name || "");
      setMainSrc(picked.mainSrc);
      setGalleryIndex(0);
      setImgKey((k) => k + 1);
      setLoading(false);
    };

    const cached = getCachedProduct(String(id));
    if (cached) {
      applyProduct(cached);
    } else {
      setLoading(true);
      setProduct(null);
    }

    (async () => {
      const result = await fetchProductById(String(id));
      if (!mounted) return;
      if (!result.success || !result.data) {
        if (!cached) {
          setError(result.error || "Product not found");
          setProduct(null);
          setLoading(false);
        }
        return;
      }
      if (!result.cached || !cached) {
        applyProduct(result.data);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    let raw = [];
    if (product.images?.length) {
      raw = product.images
        .map((i) => (typeof i === "string" ? i : i.src))
        .filter(Boolean)
        .slice(0, 4);
    }
    if (!raw.length) {
      const colors = product.colorOptions || [];
      raw = colors.map((c) => c.imageUrl || c.image).filter(Boolean).slice(0, 4);
    }
    if (!raw.length) raw = [productImage(product, 1000)];
    return raw.map((src) => optimizeImageUrl(src, 1000));
  }, [product]);

  const sizeOptions = product?.sizeOptions || [];
  const colorOptions = product?.colorOptions || [];

  const selectedOpt = sizeOptions.find((o) => o.size === size);
  const sizeOk =
    !sizeOptions.length ||
    (selectedOpt && selectedOpt.available && !selectedOpt.disabled);
  const canBuy = product?.inStock !== false && sizeOk;
  const current = product ? salePrice(product) : 0;
  const before = product ? listedPrice(product) : 0;
  const onSale =
    !!product?.onSale || (before > current && product?.priceBefore != null);

  const showMain = mainSrc || gallery[galleryIndex] || PLACEHOLDER;

  const selectGallery = (i) => {
    setGalleryIndex(i);
    setMainSrc(gallery[i]);
    setImgKey((k) => k + 1);
  };

  const selectColor = (c) => {
    if (c.disabled) return;
    setColor(c.name);
    if (c.imageUrl) {
      const next = optimizeImageUrl(c.imageUrl, 1000);
      setMainSrc(next);
      setImgKey((k) => k + 1);
      const idx = gallery.findIndex((src) => src === next);
      if (idx >= 0) setGalleryIndex(idx);
    }
  };

  const add = async () => {
    if (!product || !canBuy) return;
    if (sizeOptions.length && !size) {
      setSizeHint(true);
      return;
    }
    if (sizeOptions.length && (!selectedOpt || selectedOpt.disabled)) {
      setSizeHint(true);
      return;
    }
    setAdding(true);
    setAdded(false);
    const result = await cart.addToCart(
      {
        ...product,
        selectedSize: size || "One Size",
        selectedColor: color,
        imageUrl: showMain,
        unitPrice: current,
      },
      qty,
      size || "One Size"
    );
    setAdding(false);
    if (result?.success !== false) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    }
  };

  if (loading) {
    return (
      <div className="df-container">
        <div className="df-pdp df-pdp-skel">
          <div className="df-skel" style={{ aspectRatio: "3/4" }} />
          <div>
            <div
              className="df-skel"
              style={{ height: 28, width: "70%", marginBottom: 12 }}
            />
            <div
              className="df-skel"
              style={{ height: 20, width: "30%", marginBottom: 24 }}
            />
            <div className="df-skel" style={{ height: 48, width: "100%" }} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="df-container df-empty">
        <div className="df-empty-box">
          <h3>Not found</h3>
          <p>{error || "Product not found"}</p>
          <Link href="/shop" className="df-btn">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const productTitle = `${product.title} | Dressify`;
  const productDesc =
    (product.shortDescription || product.description || "")
      .replace(/[#*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 155) ||
    `Shop ${product.title} at Dressify Mens Clothing. Cash on Delivery across Pakistan.`;

  return (
    <div className="df-container df-pdp-page">
      <Head>
        <title>{productTitle}</title>
        <meta name="description" content={productDesc} />
        <meta property="og:title" content={productTitle} />
        {showMain ? <meta property="og:image" content={showMain} /> : null}
      </Head>
      <nav className="df-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span>/</span>
        <Link href="/shop">Shop</Link>
        <span>/</span>
        <span>{product.title}</span>
      </nav>

      <div className="df-pdp">
        <div className="df-pdp-gallery">
          <div className="df-pdp-main">
            {onSale ? (
              <span className="df-badge sale df-pdp-sale">
                {product.saleLabel || "Sale"}
              </span>
            ) : null}
            <img
              key={imgKey}
              className="df-pdp-fade"
              src={showMain}
              alt={product.title}
              width={1000}
              height={1333}
              fetchPriority="high"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = PLACEHOLDER;
              }}
            />
          </div>
          {gallery.length > 1 ? (
            <div className="df-thumbs">
              {gallery.map((src, i) => (
                <button
                  key={src + i}
                  type="button"
                  className={
                    showMain === src || galleryIndex === i
                      ? "is-active"
                      : undefined
                  }
                  onClick={() => selectGallery(i)}
                >
                  <img
                    src={optimizeImageUrl(src, 200)}
                    alt=""
                    width={200}
                    height={267}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PLACEHOLDER;
                    }}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="df-pdp-info">
          <div className="df-pdp-summary">
            {product.productTypeLabel || product.productType ? (
              <p className="df-pdp-cat">
                {product.productTypeLabel || product.productType}
              </p>
            ) : product.category && product.category !== "fashion" ? (
              <p className="df-pdp-cat">{product.category}</p>
            ) : null}
            <h1>{product.title}</h1>

            <div className="df-pdp-price product-price">
              {onSale && before > current ? (
                <del className="price-before">{formatPrice(before)}</del>
              ) : null}
              <span className={onSale ? "sale price-after" : "price-after"}>
                {formatPrice(current)}
              </span>
              {onSale ? (
                <span className="df-price-tag">
                  {product.saleLabel || "Sale"}
                </span>
              ) : null}
            </div>
          </div>

          {product.description ? (
            <ProductDescription text={product.description} />
          ) : null}

          <div className="df-pdp-purchase">
            {colorOptions.length > 0 ? (
              <div className="df-pdp-block color-row">
                <p className="df-option-label">
                  Colour{color ? `: ${color}` : ""}
                </p>
                <div className="df-swatches">
                  {colorOptions.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      title={c.name}
                      disabled={c.disabled}
                      aria-label={c.name}
                      className={`df-swatch ${
                        color === c.name ? "is-selected" : ""
                      } ${c.disabled ? "is-disabled" : ""}`}
                      style={{ backgroundColor: c.hex || "#ccc" }}
                      onClick={() => selectColor(c)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {sizeOptions.length > 0 ? (
              <div className="df-pdp-block">
                <p className="df-option-label">Select size</p>
                <div className="df-options df-size-grid size-list">
                  {sizeOptions.map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      disabled={opt.disabled}
                      className={`df-option size-btn ${
                        opt.disabled ? "is-oos size-btn--unavailable" : ""
                      } ${
                        !opt.disabled && size === opt.size
                          ? "is-active size-btn--selected"
                          : ""
                      }`}
                      onClick={() => {
                        if (opt.disabled) return;
                        setSize(opt.size);
                        setSizeHint(false);
                      }}
                    >
                      {opt.size}
                    </button>
                  ))}
                </div>
                {sizeHint ? (
                  <p className="df-size-hint">Please select an available size</p>
                ) : null}
                <ProductSizeGuide sizeGuide={product.sizeGuide} />
              </div>
            ) : (
              <ProductSizeGuide sizeGuide={product.sizeGuide} />
            )}

            <div className="df-pdp-actions">
              {!canBuy ? (
                <p className="df-stock out">Currently unavailable</p>
              ) : selectedOpt?.available || !sizeOptions.length ? (
                <p className="df-stock in">
                  <span className="df-dot" /> Available
                </p>
              ) : null}

              <div className="df-buy-row">
                <div className="df-qty" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={() => setQty((n) => Math.max(1, n - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((n) => Math.min(10, n + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                className={`df-btn df-btn-bag ${adding ? "is-loading" : ""} ${
                  added ? "is-added" : ""
                }`}
                disabled={!canBuy || adding}
                onClick={add}
              >
                <span className="df-btn-label">
                  {adding
                    ? "Adding…"
                    : added
                      ? "Added to bag"
                      : canBuy
                        ? "Add to bag"
                        : "Unavailable"}
                </span>
              </button>

              <a
                className="df-btn df-btn-pill df-btn-outline df-btn-wa"
                href={whatsAppUrl(
                  productWhatsAppMessage({
                    title: product.title,
                    color: color || "",
                    size: size || "",
                    price: formatPrice(current),
                    url: `https://dressifyclothing.com/product/${product.id}`,
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>

          <div className="df-pdp-accords">
            <Accordion title="Delivery & payment" defaultOpen>
              <p>
                Cash on Delivery available. Free shipping on orders over Rs.
                2,999. Standard delivery 3–5 business days in major cities.
              </p>
            </Accordion>
            <Accordion title="Returns">
              <p>
                Contact us within 7 days for exchange support if the item is
                unused and in original condition.
              </p>
            </Accordion>
          </div>
        </div>
      </div>

      <ProductReviews productId={product.id} productName={product.title} />
    </div>
  );
}
