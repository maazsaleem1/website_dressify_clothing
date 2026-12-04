# Dressify website ↔ POS Integration Guide

Catalog, checkout, reviews, menu, and size guides come from **Market POS** public API.  
Cart is **localStorage only** (no Firebase). Order emails are sent by **POS EmailJS**, not the browser.

## Status (current)

- [x] `helpers/pos/pos-api.js` — public GET/POST
- [x] `helpers/pos/mapPosProduct.js` — includes `sizeGuide`
- [x] `helpers/inventoryService.js` — POS catalog + cache
- [x] Checkout → `POST /api/public/orders` with `sendEmail: true`
- [x] Client EmailJS **removed** (POS sends customer + owner mail)
- [x] PDP reviews → POS reviews API
- [x] Cart → `helpers/cart/cartStorage.js` (local)
- [x] Firebase removed from website

## Env (website `.env.local` / Netlify)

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

**Do not** put `EMAILJS_*` on the website. See [`WEBSITE_ORDER_EMAILS.md`](./WEBSITE_ORDER_EMAILS.md).

## CORS (POS)

```env
PUBLIC_WEBSITE_ORIGINS=https://dressifyclothing.com,https://www.dressifyclothing.com,http://localhost:3000
```

## Public API

| Endpoint | Use |
|---|---|
| `GET /api/public/products?shopId=` | List / detail / filters (`sizeGuide` on product) |
| `GET /api/public/categories?shopId=` | Categories |
| `GET /api/public/product-types?shopId=` | Type chips |
| `GET /api/public/website-categories?shopId=` | Nested menu (drawer) |
| `GET /api/public/products?categorySlug=` | Menu category filter |
| `GET /api/public/products?newArrival=true` | New arrivals |
| `POST /api/public/orders` | Checkout (`customer.email` + `sendEmail: true`) |
| `GET` / `POST /api/public/reviews` | Reviews |

**Orders:** Server sets `orderNumber` (`ORD-…`), `status: Pending`.  
Admin: POS → Online orders.

**Size guide:** When POS attaches a chart + show ON → `product.sizeGuide`; else `null` (PDP hides section).

## Code map

| Call | Path |
|---|---|
| `createOrder()` | `helpers/orderService.js` → POS |
| Reviews | `helpers/reviewService.js` → POS |
| Catalog | `helpers/inventoryService.js` → POS |
| Cart | `helpers/cart/cartStorage.js` |

## Confirmed against live POS

- Products API `200` + `sizeGuide` when configured
- Orders API `201` with full payload
- Details: [`WEBSITE_ORDER_EMAILS.md`](./WEBSITE_ORDER_EMAILS.md)

## Test

1. `npm run dev` with `.env.local` POS URL + shop ID  
2. Place COD order with a real email you can check  
3. Confirm order in POS → Online orders  
4. Confirm customer + owner emails (POS EmailJS env must be set)
