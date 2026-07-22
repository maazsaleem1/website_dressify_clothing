import { Link } from 'react-router-dom';
import LazyImage from './LazyImage';
import './ProductCard.css';

function formatCurrency(value) {
    if (value === null || value === undefined || value === '') return null;
    return `Rs. ${parseFloat(value).toLocaleString()}`;
}

/** Make "ChicagoSweatshirt" → "Chicago Sweatshirt" for nicer display */
function formatProductName(name) {
    if (!name) return 'Unnamed product';
    return name
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[_-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function getImages(product) {
    const primary =
        product.imageUrl && product.imageUrl.trim() !== ''
            ? product.imageUrl
            : product.productImages?.[0] || null;

    const hover =
        product.productImages?.length > 1
            ? product.productImages[1]
            : null;

    return { primary, hover: hover && hover !== primary ? hover : null };
}

function getBadge(product) {
    const compareAt =
        product.onlinePrice && product.sellingPrice && parseFloat(product.sellingPrice) > parseFloat(product.onlinePrice)
            ? product.sellingPrice
            : null;
    const tag = (product.tag || product.status || '').toLowerCase();
    const isNew = tag === 'new' || product.isNew === true || product.new === true;
    const isSale =
        tag === 'sale' ||
        product.isSale === true ||
        product.sale === true ||
        Boolean(compareAt);

    if (isSale) return 'sale';
    if (isNew) return 'new';
    return null;
}

function getStockHint(product) {
    let qty = product.quantity;
    if (product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0) {
        qty = product.sizes.reduce((sum, sizeItem) => {
            const n =
                typeof sizeItem === 'object' && sizeItem.quantity !== undefined
                    ? sizeItem.quantity
                    : 0;
            return sum + (typeof n === 'number' ? n : parseInt(n, 10) || 0);
        }, 0);
    }
    const threshold = product.lowStockThreshold || 10;
    if (qty === undefined || qty === null || qty === '') return null;
    const n = typeof qty === 'number' ? qty : parseInt(qty, 10) || 0;
    if (n <= 0) return 'Sold out';
    if (n <= threshold) return 'Few left';
    return null;
}

function getSizeLabels(product) {
    if (!product.sizes || !Array.isArray(product.sizes)) return [];
    return product.sizes
        .map((s) => (typeof s === 'object' && s.size ? s.size : s))
        .filter(Boolean)
        .filter((size, i, arr) => arr.indexOf(size) === i)
        .slice(0, 5);
}

function ProductCard({ product, onQuickAdd, quickAddLoading = false, showQuickAdd = true }) {
    const { primary, hover } = getImages(product);
    const badge = getBadge(product);
    const stockHint = getStockHint(product);
    const sizes = getSizeLabels(product);
    const soldOut = stockHint === 'Sold out';
    const onlinePrice = product.onlinePrice || product.sellingPrice;
    const compareAt =
        product.onlinePrice &&
        product.sellingPrice &&
        parseFloat(product.sellingPrice) > parseFloat(product.onlinePrice)
            ? product.sellingPrice
            : null;
    const displayName = formatProductName(product.productName);

    return (
        <article className={`pcard ${soldOut ? 'pcard--soldout' : ''}`}>
            <div className="pcard-media">
                <Link to={`/products/${product.id}`} className="pcard-media-link" tabIndex={-1} aria-hidden="true">
                    {primary ? (
                        <>
                            <LazyImage
                                src={primary}
                                alt={displayName}
                                className="pcard-img pcard-img-primary"
                            />
                            {hover && (
                                <LazyImage
                                    src={hover}
                                    alt=""
                                    className="pcard-img pcard-img-secondary"
                                    aria-hidden="true"
                                />
                            )}
                        </>
                    ) : (
                        <div className="pcard-placeholder">
                            <span>Dressify</span>
                        </div>
                    )}
                </Link>

                {badge && (
                    <span className={`pcard-badge pcard-badge--${badge}`}>
                        {badge === 'sale' ? 'Sale' : 'New'}
                    </span>
                )}

                {stockHint && (
                    <span className={`pcard-stock ${soldOut ? 'pcard-stock--out' : ''}`}>
                        {stockHint}
                    </span>
                )}

                <div className="pcard-media-actions">
                    <Link to={`/products/${product.id}`} className="pcard-view">
                        View
                    </Link>
                    {showQuickAdd && onQuickAdd && !soldOut && (
                        <button
                            type="button"
                            className="pcard-add"
                            disabled={quickAddLoading}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onQuickAdd(e, product);
                            }}
                        >
                            {quickAddLoading ? 'Adding…' : 'Add to bag'}
                        </button>
                    )}
                </div>
            </div>

            <div className="pcard-body">
                {sizes.length > 0 && (
                    <div className="pcard-sizes" aria-label="Available sizes">
                        {sizes.map((size) => (
                            <span key={size} className="pcard-size">{size}</span>
                        ))}
                    </div>
                )}

                <Link to={`/products/${product.id}`} className="pcard-name-link">
                    <h3 className="pcard-name">{displayName}</h3>
                </Link>

                <div className="pcard-footer">
                    <div className="pcard-price-row">
                        {compareAt ? (
                            <>
                                <span className="pcard-price pcard-price--now">{formatCurrency(onlinePrice)}</span>
                                <span className="pcard-price pcard-price--was">{formatCurrency(compareAt)}</span>
                            </>
                        ) : onlinePrice ? (
                            <span className="pcard-price">{formatCurrency(onlinePrice)}</span>
                        ) : (
                            <span className="pcard-price pcard-price--muted">Price on request</span>
                        )}
                    </div>

                    {showQuickAdd && onQuickAdd && !soldOut && (
                        <button
                            type="button"
                            className="pcard-bag-btn"
                            disabled={quickAddLoading}
                            onClick={(e) => onQuickAdd(e, product)}
                        >
                            {quickAddLoading ? '…' : 'Add to bag'}
                        </button>
                    )}
                    {(!showQuickAdd || !onQuickAdd) && !soldOut && (
                        <Link to={`/products/${product.id}`} className="pcard-bag-btn pcard-bag-btn--link">
                            Shop now
                        </Link>
                    )}
                    {soldOut && (
                        <Link to={`/products/${product.id}`} className="pcard-bag-btn pcard-bag-btn--muted">
                            View
                        </Link>
                    )}
                </div>
            </div>
        </article>
    );
}

export default ProductCard;
