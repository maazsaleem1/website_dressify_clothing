# Dressify H&M revamp — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ship simple H&M-style Dressify storefront on Next.js with POS catalog + Firebase cart/checkout.

## Task 1: Global styles + layout shell
- Create `styles/dressify.css`, `components/dressify/*`
- Slim `pages/_app.js` (CartContext + Toast only)

## Task 2: Home + Shop + Product
- `pages/index.js`, `pages/shop/index.js`, `pages/product/[id].js`
- Use `fetchInventory` / `fetchCategories` / `fetchProductById`

## Task 3: Cart + Checkout + Contact + Order success
- Reuse CartContext + `createOrder` + email helper
- Redirect old Multikart shop/PDP URLs to new routes
