# Dressify / Website ↔ POS Integration Guide

Yeh document **website (Dressify) codebase** ke liye hai.  
Goal: Catalog + orders + reviews **Market POS MongoDB public API** se.

## Status (implemented)

- [x] `helpers/pos/pos-api.js` — public GET/POST (products, categories, types, orders, reviews)
- [x] `helpers/pos/mapPosProduct.js` — POS → website product model
- [x] `helpers/firebase/inventoryService.js` — POS catalog (same exports)
- [x] Checkout → `POST /api/public/orders` (`sendEmail: true`) + website EmailJS fallback (POS `EMAILJS_*` abhi missing)
- [x] PDP reviews → `GET` / `POST /api/public/reviews`
- [x] Firebase `orders` / `reviews` writes removed
- [ ] Cart still Firebase session (`carts`) — optional later
- [ ] Contact / sliders — optional Firebase

## Env (`.env.local`)

```env
NEXT_PUBLIC_POS_API_URL=https://sale-pos-eta.vercel.app
NEXT_PUBLIC_POS_SHOP_ID=6a54e5cc233ddea89b76662c
```

Local POS:

```env
NEXT_PUBLIC_POS_API_URL=http://localhost:3001
NEXT_PUBLIC_POS_SHOP_ID=6a54e5cc233ddea89b76662c
```

Shop ID: POS → Settings → Copy.

## Netlify / CORS

Build-time bake `NEXT_PUBLIC_*`, then Drop upload.

POS:

```env
PUBLIC_WEBSITE_ORIGINS=https://dressifyclothing.com,https://www.dressifyclothing.com,http://localhost:3000
```

## Public API

| Endpoint | Use |
|---|---|
| `GET /api/public/products?shopId=` | Product list / detail / filters |
| `GET /api/public/categories?shopId=` | Categories |
| `GET /api/public/product-types?shopId=` | Type chips |
| `GET /api/public/website-categories?shopId=` | Nested menu tree (side drawer) |
| `GET /api/public/products?categorySlug=` | Menu category filter (subtree) |
| `GET /api/public/products?newArrival=true` | New Arrival products |
| `POST /api/public/orders` | Checkout (email required) |
| `GET /api/public/reviews?shopId=&productId=` | Approved reviews |
| `POST /api/public/reviews` | Submit review → `pending` |

**Orders:** Server sets `orderNumber` (`ORD-…`), `status: Pending`.  
Admin: POS → Online orders (`Pending → Accepted → Shipped → Delivered` / `Cancelled`).  
**Accept** cuts stock by `productId` + `size` / `color`.

**Reviews:** Admin POS → Reviews (approve / reject / delete).

## Website checklist

- [x] Checkout → `POST /api/public/orders` with `customer.email`
- [x] PDP form → `POST /api/public/reviews`
- [x] PDP list → `GET /api/public/reviews?productId=` (approved)
- [ ] CORS: POS `PUBLIC_WEBSITE_ORIGINS` includes website domain
- [x] Remove Firebase orders / reviews writes

## Code map

| Call | Now |
|---|---|
| `createOrder()` | `helpers/firebase/orderService.js` → POS |
| `getProductReviews()` / `submitReview()` | → POS |
| `fetchInventory()` / `fetchProductById()` | → POS catalog |

## Test

```bash
curl "https://sale-pos-eta.vercel.app/api/public/products?shopId=6a54e5cc233ddea89b76662c"
curl "https://sale-pos-eta.vercel.app/api/public/reviews?shopId=6a54e5cc233ddea89b76662c&productId=PRODUCT_ID"
```

Place a test order from `/checkout` → confirm in POS **Online orders**.

**Note (live POS):** `GET/POST /api/public/products` works on `sale-pos-eta.vercel.app`.  
`/api/public/orders` and `/api/public/reviews` currently **404** until that POS deploy includes those routes — then website checkout/reviews will work without further website changes.
