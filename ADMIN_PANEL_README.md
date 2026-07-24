# Dressify Storefront — Admin Panel Guide

Yeh document **inventory / admin panel** ke liye hai.  
Isme woh fields aur settings hain jo website (Multikart UI + Dressify data) pe dikhne ke liye **zaroor** set karni hain.

Website path: Multikart frontend (Dressify branding)  
Firebase project: `dressifyclothing-77a5e`

---

## 1) Products (`inventory` collection)

Har product jo website pe dikhana hai:

| Field | Required? | Detail |
|--------|-----------|--------|
| `onlineStatus` | **YES** | `true` hona chahiye. Warna product shop/home pe **nahi** aayega. |
| `productName` | **YES** | Product title (e.g. `Contrast Collar Lux`) |
| `onlinePrice` | **YES** | Website selling price (PKR). Iske baghair price `Rs. 0` dikhegi. |
| `sellingPrice` | Optional | Compare-at / “Was” price. Agar `sellingPrice` > `onlinePrice` ho to **sale** dikhega. |
| `imageUrl` | **YES** | Main product image (full URL) |
| `productImages` | Recommended | Extra images array. 2nd image hover/back ke liye (optional) |
| `sizes` | Recommended | `[{ size: "M", quantity: 10 }, { size: "L", quantity: 5 }]` |
| `description` | Recommended | Product detail page pe dikhega |
| `careGuide` | Optional | Care tab pe |
| `sku` | Optional | Order / cart ke liye |
| `categoryId` | Recommended | Shop filter / category banners |
| `brandId` | Optional | Brand filter |
| `tag` / `isNew` / `isSale` | Optional | “new” / “sale” badges |
| `status` | Avoid | `hidden` / `hide` mat rakho online products pe |

### Price rules (important)
- Website price = **`onlinePrice`** (primary)
- Agar `onlinePrice` empty ho → fallback `sellingPrice`
- Sale badge: jab `sellingPrice` > `onlinePrice`

### Size rules
- `sizes: [{ size, quantity }]`
- Agar sizes na hon → site “One Size” use karti hai

### Men’s store only
- Is storefront pe **sirf men’s** dikhana hai
- Women / ladies / girls named categories **skip** hoti hain
- Product categories bhi men’s rakho

---

## 2) Categories (`categories` collection)

**Admin:** Brands & Categories → Categories tab

Shop sidebar + home collection banners ke liye:

| Field | Required? | Detail |
|--------|-----------|--------|
| `name` | **YES** | e.g. `Men's Clothing`, `T-Shirts` (women/ladies/girls naam mat do) |
| `imageUrl` | Recommended | Home collection / category banner |
| `parentCategoryId` | Optional | Main = `null`; subcategory = parent category id |
| `brandId` | Admin required | Category brand se linked |
| `isActive` | Default `true` | `false` → website pe nahi dikhegi |

### Example tree (admin)

```
Men's Clothing          ← parentCategoryId: null
├── T-Shirts
├── Trousers
├── Drop Shoulder T-Shirts
├── Shirts
└── Hoodies             ← har child ka parentCategoryId = Men's Clothing id
```

### Products

- Inventory form → **subcategory select** → wahi id `categoryId` mein save
- Example: Black Oversized T-Shirt → `categoryId` = Drop Shoulder T-Shirts

### Website pe dikhega

- Shop sidebar: **All Products** + admin tree (parent → children)
- Click **subcategory** → sirf uske products
- Click **parent** → us parent + uski saari subcategories ke products
- Home → 2 collection banners (women names exclude)

---

## 3) Homepage Sliders (`sliders` collection)

Home hero Multikart slider UI mein yeh images aati hain:

| Field | Required? | Detail |
|--------|-----------|--------|
| `imageUrl` or `backgroundImageUrl` | **YES** | Full-bleed hero image URL |
| `status` | **YES** | `true` / `active` |
| `heading` | Recommended | Bada text (e.g. `NEW COLLECTION`) |
| `subheading` | Recommended | Chhota text (e.g. `Welcome To Dressify`) |
| `ctaText` | Optional | Button text (default: `Shop Now`) |
| `ctaLink` | Optional | e.g. `/shop/left_sidebar` |
| `order` / `displayOrder` | Optional | Slide order (chhota pehle) |
| `productId` / `productIds` / `categoryId` / `brandId` | Optional | CTA deep-link |

### Slider image tips (Multikart look)
- Wide landscape images (approx **1920×800** ya similar)
- Text readable: dark image pe light text, light image pe dark text (site auto adjust karti hai)
- Men’s fashion images use karo (women promo banners mat)

Agar koi active slider na ho → site Multikart fallback banner dikhati hai.

---

## 4) Reviews (`reviews` collection)

Customer review PDP pe:

| Field | Who sets | Detail |
|--------|----------|--------|
| `productId` | Customer form | Product Firestore id |
| `customerName`, `customerEmail` | Customer | |
| `rating` | Customer | 1–5 |
| `reviewTitle`, `reviewText` | Customer | |
| `status` | **Admin** | Naya review `pending`. Website pe **sirf `approved`** dikhega. |

**Admin kaam:** pending reviews approve / reject karo.

---

## 5) Cart & Orders (auto — website se)

Admin usually create nahi karta; website likhti hai:

### Carts (`carts`)
- Session cart documents
- Read for support if needed

### Orders (`orders`)
Website checkout (COD / EasyPaisa) yeh fields likhti hai:

- `orderNumber` (e.g. `ORD-...`)
- `customer` `{ name, email, phone }`
- `items[]` (name, size, qty, unitPrice, imageUrl, inventoryId)
- `subtotal`, `shipping` (Rs. **249**), `tax`, `totalAmount`
- `paymentMethod`: `Cash on Delivery` | `EasyPaisa`
- `paymentStatus`, `status`: usually `Pending`
- `shippingAddress`, `notes`
- `shippingDetails` `{ country, state, city, postalCode, fullAddress }` (checkout form)

**Admin kaam:** orders list → status update, EasyPaisa payment confirm, tracking number.

---

## 6) Brands (`brands` collection) — optional

Agar brand filter chahiye:

| Field | Detail |
|--------|--------|
| `name` | Brand display name |
| Link products with `brandId` | |

---

## 7) Multikart jaisa look — checklist

Admin se yeh complete karo taake site Multikart jaisi filled lage:

1. **8+ online products** (`onlineStatus: true`) with images + `onlinePrice`
2. **2–4 active sliders** (men’s hero images + heading/subheading)
3. **3–6 men’s categories** with images
4. Products pe **sizes + stock**
5. Kuch products pe **sale** (`sellingPrice` > `onlinePrice`) aur **new** tag
6. Reviews approve karo taake PDP pe social proof dikhe
7. Women / electronics / vegetables type demo categories **mat** rakho

---

## 8) Common problems → fix

| Website pe dikha | Admin fix |
|------------------|-----------|
| Product list empty | `onlineStatus` = `true` |
| Price `Rs. 0.00` | `onlinePrice` set karo |
| Double / ghost image | Alag `productImages[1]` do, ya 1 image rakho |
| Slider pe Multikart purani image | `sliders` mein active + `imageUrl` add karo |
| Category empty / galat | Men’s categories add; women names hatao |
| Review nahi dikh raha | `status: approved` karo |
| Order email nahi | EmailJS pehle se wired hai; customer email sahi ho |
| Email mein **$** dikhe | EmailJS template se hardcoded `$` hatao — code ab `Rs.` bhejta hai |

---

## 9) Quick “minimum live store” (smallest setup)

1. 1 category: `Men's Wear` + image  
2. 4 products: name, `onlinePrice`, `imageUrl`, sizes, `onlineStatus: true`  
3. 2 sliders: image + heading + subheading + `status: true`  
4. Test: Home → Shop → Add to cart → Checkout (COD)

Iske baad site Multikart layout mein real Dressify data ke sath chalni chahiye.

---

## 10) Contact messages (`contactMessages` collection)

Website Contact form saves here for admin:

| Field | Type | Notes |
|--------|------|--------|
| `firstName` | string | |
| `lastName` | string | |
| `phone` | string | |
| `email` | string | |
| `message` | string | Customer issue / message |
| `status` | string | Default `new`. Admin: `new` → `read` → `resolved` |
| `source` | string | `storefront-contact` |
| `createdAt` / `updatedAt` | timestamp | |

**Admin panel:** list `contactMessages` ordered by `createdAt` desc so you can see customer issues.

---

## Contact / notes for developer

- Frontend GraphQL demo products use nahi karti — sirf Firebase
- Currency: PKR (Rs.), shipping Rs. 249, COD + EasyPaisa
- Branding: Dressify
- About Us page nav se remove hai; Contact → `contactMessages` collection

