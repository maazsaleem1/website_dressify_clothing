# Dressify × Multikart Port — Design

**Date:** 2026-07-24  
**Status:** Approved for implementation

## Goal

Keep Multikart Fashion UI/layout; wire Dressify Firebase commerce (inventory, session cart, COD/EasyPaisa checkout, EmailJS, reviews). Brand as **Dressify**. No CMS sliders — Multikart home banner stays. Admin remains external inventory-dashboard.

## Architecture

- Next.js Multikart frontend + Firestore (`dressifyclothing-77a5e`)
- Replace Apollo product queries with inventory service + Multikart-shaped mapper
- Cart: Multikart Context API + Firestore `carts` persistence
- Wishlist/Compare: existing Multikart localStorage
- Strip demo layouts, vendor, theme customizer, currency switcher (PKR fixed)

## Out of scope

Firebase homepage sliders; customer auth; Multikart GraphQL demo API.
