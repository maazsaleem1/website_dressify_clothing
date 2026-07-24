# Admin Category Tree — Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Shop sidebar shows admin category tree (`parentCategoryId`); click filters inventory by category id (parent includes children).

**Architecture:** Helpers in `inventoryService` / small category util; update `category.js` UI; expand `productList.js` filter for parent → child ids.

**Tech Stack:** Next.js, Firestore `categories` + `inventory`

## Global Constraints

- Keep `inventory` + `categories` (no new collections)
- Admin drives what appears; no hardcoded Men’s Fashion
- Skip `isActive === false` and women-named categories

---

### Task 1: Category helpers

**Files:** `helpers/firebase/inventoryService.js` (or `categoryHelpers.js`)

- [x] `isActiveCategory`, `buildCategoryTree`, `getCategoryFilterIds(categories, selectedId)`

### Task 2: Sidebar + product filter

**Files:** `pages/shop/common/category.js`, `pages/shop/common/productList.js`

- [x] Nested sidebar list
- [x] Parent click filters parent + children product ids

### Task 3: Docs

**Files:** `ADMIN_PANEL_README.md`, design spec already written

- [x] Document parent/subcategory + sidebar behavior
