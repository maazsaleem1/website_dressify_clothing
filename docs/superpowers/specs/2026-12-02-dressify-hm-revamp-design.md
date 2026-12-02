# Dressify H&M-style storefront revamp

## Goal
Replace Multikart UI with a simple clothing site inspired by H&M (Mobbin): white canvas, black text, red accent, product-first grid.

## Scope (v1)
- Pages: Home, Shop, Product detail, Cart, Checkout (COD / EasyPaisa), Contact, Order success
- Catalog: Market POS public API (`helpers/pos` + `inventoryService`)
- Cart / orders: existing Firebase cart + `createOrder`
- Out: wishlist, compare, Multikart demos, GraphQL, dark toggle, vendor pages in nav

## Visual
- Fonts: Outfit (display) + DM Sans (UI)
- Colors: `--df-bg #fff`, `--df-ink #111`, `--df-muted #6b6b6b`, `--df-accent #e50010`
- Full-bleed hero on home; brand “Dressify” hero-level; no Multikart card clutter

## Stack
Same Next.js pages router; slim `_app` without Multikart SCSS / Apollo / wishlist / compare.
