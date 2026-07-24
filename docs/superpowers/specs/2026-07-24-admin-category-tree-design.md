# Dressify — Admin-Driven Category Tree (Shop Sidebar)

**Date:** 2026-07-24  
**Status:** Approved

## Goal

Shop left sidebar shows **exactly what admin creates** in Firestore `categories` (parent + subcategories via `parentCategoryId`). Clicking a category filters `inventory` products by `categoryId`.

## Data (unchanged admin schema)

- `categories`: `name`, `imageUrl`, `parentCategoryId` (`null` = root), `isActive`, `brandId`
- `inventory`: `categoryId` = selected category/subcategory id; `onlineStatus` for website visibility

## Storefront behavior

1. Load all categories; skip inactive (`isActive === false`) and women-named categories.
2. Build tree: roots where `!parentCategoryId`; children grouped by parent id.
3. Sidebar: **All Products** + nested tree (admin order: name sort).
4. Click subcategory → `?category=<id>` → products with that `categoryId`.
5. Click parent → products whose `categoryId` is the parent **or any child** of that parent.
6. Remove hardcoded “Men’s Fashion” fake link.

## Out of scope

- Admin panel UI changes
- New `products` / `subcategories` collections
- Nav mega-menu redesign (shop sidebar only for this change; home banners keep using category list as today)
