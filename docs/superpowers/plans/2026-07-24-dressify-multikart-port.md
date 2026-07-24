# Dressify Multikart Port Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Multikart Fashion UI + Dressify Firebase commerce, branded Dressify.

**Architecture:** Replace GraphQL product/cart/checkout with Firestore services; keep Multikart layouts; wishlist/compare localStorage.

**Tech Stack:** Next.js 13, Firebase Firestore, EmailJS, React Context

## Global Constraints

- No CMS sliders; Multikart home banner stays
- Currency PKR (Rs.)
- Shipping Rs. 249; COD + EasyPaisa
- Admin is external inventory-dashboard

## Tasks

- [x] Firebase config + inventory/cart/order/email/review services
- [x] Product mapper Multikart shape
- [x] CartContext → Firestore session cart
- [x] Home collections + shop list + PDP + newProduct from Firebase
- [x] Checkout guest COD/EasyPaisa + EmailJS
- [x] Reviews on PDP tabs
- [x] Slim menu + Dressify branding + remove theme customizer
- [ ] Manual verify: home products, add cart, checkout order in Firestore
