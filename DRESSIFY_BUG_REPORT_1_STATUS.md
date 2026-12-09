# Dressify Website Bug Report 1 — Fix Status

**Site:** https://dressifyclothing.com  
**Report date:** 9 December 2026  
**Status document date:** 9 December 2026  
**Source:** Dressify Website Bug Report 1.pdf  

This document lists every issue from Bug Report 1, what was fixed in the website code, and what still needs to be done in the **POS / admin panel**.

---

## Quick summary

| # | Issue | Priority | Status | Who fixes |
|---|--------|----------|--------|-----------|
| 1 | sitemap.xml + robots.txt missing | High | **Fixed (code)** | Website |
| 2 | Same page title on almost every page | High | **Fixed (code)** | Website |
| 3 | Internal / developer text visible to customers | Medium | **Fixed (code)** | Website |
| 4 | Colour spelling: “haider grey” | Low | **Pending** | Admin / POS |
| 5 | Empty “Shirts” category in menu | Medium | **Partially fixed** | Website hides empty cats; Admin can still add shirts or clean categories |
| 6 | Product categories don’t match | Medium | **Pending** | Admin / POS |
| 7 | Search icon doesn’t open search | Medium | **Fixed (code)** | Website |
| 8 | Shipping charge hidden until checkout | High | **Fixed (code)** | Website |

**Code done:** #1, #2, #3, #5 (auto-hide), #7, #8  
**Admin still required:** #4, #6 (and optional cleanup for #5)

> **Note:** Code fixes appear on the live site only after deploy / push to production.

---

## Part A — Fixed in website code

### Bug 1 — sitemap.xml and robots.txt missing (High)

**Problem:**  
`/sitemap.xml` and `/robots.txt` returned “Page not found”, so Google could not discover pages properly.

**What we fixed:**
- Added `public/robots.txt`
  - Allows public pages
  - Disallows `/cart`, `/checkout`, `/order-success`
  - Points to `https://dressifyclothing.com/sitemap.xml`
- Added `pages/sitemap.xml.js`
  - Returns live XML sitemap
  - Includes homepage, shop, new arrivals, about, contact, and all product URLs from inventory

**How to verify after deploy:**
1. Open https://dressifyclothing.com/robots.txt  
2. Open https://dressifyclothing.com/sitemap.xml  
3. Both should load (plain text / XML), not a 404 page  
4. Submit the sitemap in Google Search Console

---

### Bug 2 — Same page title on almost every page (High)

**Problem:**  
Almost every page used the same browser/Google title: “Dressify Mens Clothing”.

**What we fixed:**  
Unique `<title>` and meta description on main pages, for example:

| Page | Example title |
|------|----------------|
| Homepage | Dressify – Men's Streetwear in Pakistan \| Cash on Delivery |
| Shop | Shop Men's Clothing \| Dressify |
| Category / filter | `{Category name} \| Dressify Mens Clothing` |
| Product | `{Product name} \| Dressify` |
| Cart | Shopping Bag \| Dressify Mens Clothing |
| Checkout | Checkout \| Dressify Mens Clothing |
| Contact | Contact \| Dressify Mens Clothing |
| About | About Dressify Mens Clothing *(already OK)* |
| Order success | Order Confirmed \| Dressify Mens Clothing *(noindex)* |

**How to verify after deploy:**  
Open each page → hover browser tab, or View Source → search for `<title`.

---

### Bug 3 — Internal / developer text visible to customers (Medium)

**Problem:**  
Placeholder / internal labels were shown to shoppers.

**What we fixed:**

| Location | Before | After |
|----------|--------|--------|
| Homepage eyebrow | CATEGORY TREE | Shop by category |
| Homepage eyebrow | SELECTED | Our picks |
| Product review form | Reviews appear after POS admin approval. | Your review will appear after it has been approved. |
| Cart note | Broken / internal COD line | Free shipping hint + “Cash on Delivery available.” |
| About + default meta | “…not women's ethnic wear.” | Positive description without that phrase |
| Empty shop / new arrival copy | POS admin instructions | Customer-friendly “coming soon” style text |

---

### Bug 5 — Empty “Shirts” category (Medium) — website part

**Problem:**  
Side menu showed “Shirts” with 0 products → “No products in this category yet”.

**What we fixed (code):**  
Side menu now **automatically hides categories with 0 products** (parents stay visible if they still have stocked children).

**Still optional in admin:**  
- Add real shirt products to the Shirts category, **or**  
- Remove / unpublish the empty category in POS if you don’t plan to sell shirts yet  

Direct URLs like `/shop?categorySlug=shirts` can still open if someone has the old link; the menu will no longer push customers into empty categories.

---

### Bug 7 — Search icon doesn’t open search (Medium)

**Problem:**  
Header search icon only linked to Shop; search box never focused.

**What we fixed:**
- Search icon goes to `/shop?focus=search`
- Shop page focuses and scrolls to the “Search products” input

**How to verify after deploy:**  
Any page → click magnifying glass → shop opens with search box focused → type and press Search.

---

### Bug 8 — Shipping charge hidden until checkout (High)

**Problem:**  
Cart showed shipping as “Calculated at checkout” and total without shipping. Checkout then added Rs. 249 suddenly.

**What we fixed:**
- Shared shipping rules in `helpers/shipping.js`
  - Standard shipping: **Rs. 249**
  - Free shipping from: **Rs. 2,999**
- Cart and checkout both show:
  - Shipping amount (or Free)
  - Correct grand total
  - Hint: “Add Rs. X more for FREE shipping” when under the threshold

**How to verify after deploy:**  
1. Add a product under Rs. 2,999  
2. Cart: Shipping Rs. 249 + correct total + free-shipping hint  
3. Checkout: same shipping and total  

---

## Part B — Still must be done in Admin / POS panel

These issues come from **product / catalogue data**, not storefront layout. They cannot be fully fixed by website code alone.

---

### Bug 4 — Colour spelling: “haider grey” (Low) — ADMIN

**Where:**  
Product: Mens Baggy Trouser  
Example: https://dressifyclothing.com/product/6b11aff2847bc63a2ee97a5a  

**What is wrong:**
- Light grey colour is named **“haider grey”** (typo)
- Correct name: **Heather Grey**
- Capitalisation is inconsistent (`dark grey` vs `Dark Brown` / `Black`)
- Wrong name also appears in WhatsApp order messages

**Admin checklist:**
1. Open the product in POS / admin  
2. Find colour variants  
3. Rename **haider grey** → **Heather Grey**  
4. Standardise all colour names, e.g.:
   - Dark Grey  
   - Heather Grey  
   - Dark Brown  
   - Black  
5. Check other products for the same typo  
6. Save / publish  
7. Re-check the product page and WhatsApp message text  

---

### Bug 6 — Product categories don’t match (Medium) — ADMIN

**Where:**  
Shop filter buttons, side menu categories, and product cards (e.g. Export sweatshirt).

**What is wrong:**
- Shop filters and side menu use different names / groupings  
  - Filters examples: Pants, Baggy Trouser, T-Shirt  
  - Menu examples: Tshirt, Shirts, Pants, Trouser  
- “Export sweatshirt” sits under Mens / Tshirt and uses a T-shirt photo instead of a sweatshirt photo  

**Admin checklist:**
1. Decide **one** category list for the whole store, for example:
   - T-Shirts  
   - Shirts  
   - Sweatshirts  
   - Pants  
   - Trousers  
2. Use the **same spelling** everywhere (menu, product type, breadcrumbs)  
3. Update POS website categories / product types to match that list  
4. For **Export sweatshirt**:
   - Move it to a **Sweatshirts** (or correct) category  
   - Replace the image with a real sweatshirt photo  
5. Review other products for wrong category or wrong photo  
6. Save / publish and re-check:
   - Side menu names  
   - Shop page filters  
   - Product cards / breadcrumbs  

---

### Bug 5 — Empty Shirts category — optional ADMIN cleanup

Website already hides empty categories in the menu.

**If you want Shirts to appear again:**
- Add shirt products in POS and assign them to the Shirts category  

**If you don’t sell shirts:**
- Remove or disable the empty Shirts category in POS so catalogue stays clean  

---

## Part C — After admin fixes: verification list

Use this after POS changes + website deploy:

- [ ] `/robots.txt` loads  
- [ ] `/sitemap.xml` loads with products  
- [ ] Homepage / shop / product / cart / checkout / contact each have unique titles  
- [ ] No “POS admin” / “Category tree” / “Selected” style internal labels on customer pages  
- [ ] Cart shows shipping Rs. 249 (or Free) and correct total  
- [ ] Search icon focuses the shop search box  
- [ ] Empty categories (e.g. Shirts with 0 products) do not appear in side menu  
- [ ] Mens Baggy Trouser colour shows **Heather Grey** (not haider grey)  
- [ ] Category names match across menu + shop filters  
- [ ] Export sweatshirt has correct category + correct photo  

---

## Part D — Ownership split (one glance)

### Website team / developer (done in this codebase)
1. Sitemap + robots  
2. Unique SEO titles / meta  
3. Customer-facing copy cleanup  
4. Hide empty menu categories  
5. Search icon → focus search  
6. Cart + checkout shipping parity  

### Store owner / POS admin (still pending)
1. Fix colour name **haider grey** → **Heather Grey** (+ consistent capitalisation)  
2. Align category names across menu / filters / products  
3. Fix Export sweatshirt category + image  
4. Optionally add shirts or remove empty Shirts category in POS  

---

## Part E — Deploy reminder

Local / repo changes are already applied for Part A.  

Live site updates only after you **push and deploy** (e.g. Netlify / Git).  
Admin (Part B) changes show as soon as POS catalogue is updated and the storefront refreshes inventory.

---

*End of document.*
