# Dressify Mens Clothing (website)

Next.js storefront for **Dressify Mens Clothing** (Pakistan).  
Catalog, orders, reviews, and size guides come from the **POS** public API.

## Quick start

```bash
cp .env.example .env.local
npm install
npm run dev
```

```env
NEXT_PUBLIC_POS_API_URL=https://sale-pos-eta.vercel.app
NEXT_PUBLIC_POS_SHOP_ID=6a54e5cc233ddea89b76662c
```

## Stack

- Next.js (pages router) + Dressify UI (`styles/dressify.css`)
- POS API: products, website menu, orders, reviews, size charts
- Cart: browser `localStorage` (no Firebase)
- Order emails: **POS server EmailJS only** (website does not send mail)

## Docs

| Doc | Topic |
|-----|--------|
| [`WEBSITE_INTEGRATION.md`](./WEBSITE_INTEGRATION.md) | API map, env, CORS, status |
| [`WEBSITE_ORDER_EMAILS.md`](./WEBSITE_ORDER_EMAILS.md) | Checkout → POS emails (confirmed) |

## Deploy (Netlify)

- Branch: `new-code` (or your production branch)
- Build: `npm run build` (see `netlify.toml`)
- Env: same `NEXT_PUBLIC_POS_*` as above  
- Do **not** add EmailJS keys on Netlify
