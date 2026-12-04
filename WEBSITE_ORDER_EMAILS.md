# Order emails (website ↔ POS) — confirmed

**Kaun bhejta hai?** POS server (EmailJS).  
**Website kya karti hai?** Sirf order create — browser se EmailJS **call nahi**.

POS live check (4 Dec 2026):

| Check | Result |
|-------|--------|
| `GET /api/public/products?shopId=…` | `200` — catalog OK |
| Product `sizeGuide` | Present when chart attached in POS |
| `POST /api/public/orders` (full body) | `201` — e.g. `ORD-…`, `status: Pending` |
| Website client EmailJS | **Removed** (`@emailjs/browser` uninstalled) |

---

## Flow

```
Website checkout
  → POST {POS_API}/api/public/orders
       { shopId, customer: { email }, sendEmail: true, items, … }
  → POS createOnlineOrder
       ├─ EmailJS → To = customer.email        (Order Confirmed)
       └─ EmailJS → To = OWNER_NOTIFY_EMAIL    (New order alert)
```

POS → **Online orders** pe order hamesha save hota hai (email fail ho to bhi).

| Mail | To | From |
|------|-----|------|
| Customer confirmation | Form pe jo email customer ne dali | `dressifysupport@gmail.com` |
| Owner alert | `OWNER_NOTIFY_EMAIL` | same From |

**Note:** Customer mail tabhi bhejti hai jab `sendEmail !== false` (default `true`). Owner alert naye order pe **hamesha** try hota hai (agar `OWNER_NOTIFY_EMAIL` / fallback set ho).

---

## Website env

```env
NEXT_PUBLIC_POS_API_URL=https://sale-pos-eta.vercel.app
NEXT_PUBLIC_POS_SHOP_ID=YOUR_SHOP_ID
```

**Website pe `EMAILJS_*` mat rakho.** Email keys sirf POS / Vercel pe hain.

---

## Website request (implemented)

Website repo: `helpers/orderService.js` → `helpers/pos/pos-api.js` → `createPosOrder`.

```http
POST https://sale-pos-eta.vercel.app/api/public/orders
Content-Type: application/json
```

```json
{
  "shopId": "YOUR_SHOP_ID",
  "customer": {
    "name": "Muhammad Almas",
    "email": "customer@gmail.com",
    "phone": "03xx..."
  },
  "shippingAddress": "...",
  "paymentMethod": "COD",
  "items": [
    {
      "productId": "...",
      "productName": "...",
      "size": "M",
      "color": "black",
      "quantity": 1,
      "unitPrice": 2500,
      "imageUrl": "https://..."
    }
  ],
  "subtotal": 2500,
  "shipping": 249,
  "tax": 0,
  "totalAmount": 2749,
  "sendEmail": true
}
```

### Rules

- Form email → bilkul `customer.email`
- `sendEmail: true` (ya omit — POS default `true`)
- Success → clear cart → `/order-success`
- **Mat karo:** checkout ke baad `emailjs.send(...)` browser se
- Extra fields jaise `notes` abhi public create schema mein accept/store nahi hote — bhejne se ignore

### Accepted item fields (POS schema)

`productId`, `productVariantId`, `productName`, `sku`, `color`, `size`, `quantity`, `unitPrice`, `imageUrl`

---

## POS / Vercel env (POS project)

```env
EMAILJS_SERVICE_ID=service_nzioc7a
EMAILJS_TEMPLATE_ID=template_e7ha0k3
EMAILJS_PUBLIC_KEY=hV25LzOUnqnnf2yMr
EMAILJS_PRIVATE_KEY=          # Account → API keys → Private Key (server send)
OWNER_NOTIFY_EMAIL=dressifysupport@gmail.com
NEXT_PUBLIC_SUPPORT_EMAIL=dressifysupport@gmail.com
NEXT_PUBLIC_WEBSITE_URL=https://dressifyclothing.com
NEXT_PUBLIC_BRAND_NAME=Dressify
NEXT_PUBLIC_BRAND_TAGLINE=Men's Clothing
NEXT_PUBLIC_APP_URL=https://sale-pos-eta.vercel.app
```

Env change ke baad POS **Redeploy**.

Owner resolve order: `OWNER_NOTIFY_EMAIL` → shop owner User.email → `NEXT_PUBLIC_SUPPORT_EMAIL`.

---

## EmailJS dashboard (POS team)

### Service (Gmail)

- Service ID: `service_nzioc7a`
- Connected as: **`dressifysupport@gmail.com`** (From yahi)

### Template `template_e7ha0k3`

| Field | Value |
|-------|--------|
| To Email | `{{email}}` |
| From Email | Default (connected Gmail) |
| Reply To | `dressifysupport@gmail.com` |
| Subject | `Order Confirmed #{{order_id}}!` |
| Bcc (optional) | `dressifysupport@gmail.com` |

Account → Notifications email = system alerts only — order To/From control nahi karta.

---

## Payload keys (POS → EmailJS)

| Key | Example |
|-----|---------|
| `email` | To (customer ya owner) |
| `order_id` | `ORD-…` |
| `order_date` | `4 December 2026` |
| `customer_name` | Full name |
| `orders[]` | `image_url`, `name`, `units`, `size_label`, `price` |
| `cost_shipping` / `cost_tax` / `cost_total` | `Rs. 249` |
| `shipping_address`, `payment_method`, `website_link` | … |
| `html_content` | Full HTML (agar template Content = `{{{html_content}}}`) |

---

## Admin (POS)

| State | Online orders UI |
|-------|------------------|
| Never sent | **Not sent** · Send confirmation email |
| Sent | **Email sent** · Resend |

Fields: `confirmationEmailSent`, `confirmationEmailSentAt`, `confirmationEmailCount`.

API response on create also includes `email` + `ownerEmail` result objects (`ok` / `skipped` / `error`).

---

## Website code map

| Piece | Path |
|-------|------|
| Checkout UI | `pages/checkout/index.js` |
| Create order | `helpers/orderService.js` (`sendEmail: true`) |
| POS HTTP | `helpers/pos/pos-api.js` → `POST /api/public/orders` |
| Client EmailJS | **Removed** (no `helpers/emailService.js`) |

---

## QA checklist

- [x] Website: no client EmailJS
- [x] Website: order API passes form `customer.email` + `sendEmail: true`
- [x] POS public orders endpoint accepts payload (`201`)
- [ ] EmailJS Gmail connected as `dressifysupport@gmail.com`
- [ ] Template **To** = `{{email}}`, **Reply To** = support Gmail
- [ ] POS Vercel: `EMAILJS_*` + `EMAILJS_PRIVATE_KEY` + `OWNER_NOTIFY_EMAIL`
- [ ] Live test: customer inbox gets “Order Confirmed”, From = dressifysupport
- [ ] Same order: owner alert / Bcc on `OWNER_NOTIFY_EMAIL`
- [ ] POS → Online orders mein order dikhe

---

## Related

- Integration overview: [`WEBSITE_INTEGRATION.md`](./WEBSITE_INTEGRATION.md)
- Size guide (PDP): POS size charts → `product.sizeGuide` (see Size Guide doc on POS / website team brief)
