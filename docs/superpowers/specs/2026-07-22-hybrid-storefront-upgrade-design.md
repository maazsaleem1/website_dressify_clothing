# Dressify Hybrid Storefront Upgrade — Design Spec

**Date:** 2026-07-22  
**Approach:** Hybrid (A visual base + B home storytelling + C shop discovery)  
**Status:** Phase 1 (visual system + layout) applied

## Goals

Overall customer-facing upgrade for Dressify while remaining integrated with `inventory-dashboard` via shared Firebase (`dressifyclothing-77a5e`).

## Architecture

| App | Role |
|-----|------|
| `my-clothing-store` | Customer storefront (this upgrade) |
| `inventory-dashboard` | Admin — inventory, sliders, orders, reviews |

**Contract (unchanged):**
- Store reads `inventory` where `onlineStatus === true`, prices via `onlinePrice` → `sellingPrice`, images via `productImages` / `imageUrl`
- Nav categories from Firestore `categories`
- Home hero from `sliders` (admin Slider module)
- Checkout writes `orders`; reviews stay pending until admin approves

## Visual system (A)

- Fonts: Playfair Display (brand/headings), DM Sans (UI)
- Tokens in `src/index.css`: `--color-*`, `--font-*`, `--max-width`
- Black CTAs, light borders, sale red for badges only
- Motion: header enter, scroll border, drawer fade

## Layout (Phase 1 — applied)

- Sticky promo bar + sticky header (non-home)
- Nav: New, Shop all, + categories from admin
- Mobile hamburger drawer (wired)
- Search modal wired on home + interior pages
- Footer policies live: `/shipping`, `/exchange`, `/privacy`
- Newsletter success state (no alert)
- Account icon disabled (coming later)

## Remaining phases

2. **Home (B):** editorial sections for categories/brands from admin; featured grid polish  
3. **Shop + PDP (C):** filter chips (category, brand, size, price), denser cards, size stock from admin  
4. **Cart + Checkout (A clarity):** two-column summary; keep COD / EasyPaisa → admin Orders  
5. Polish: product card hover, dead code removal (`Inventory.jsx` unused)

## Out of scope

Payment gateway rewrite, customer accounts/wishlist, admin app rebuild.
