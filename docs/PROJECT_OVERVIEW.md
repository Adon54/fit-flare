# Project Overview

## Purpose

Fit & Flare is a fashion storefront that uses Shopify as its commerce backend while providing a custom Next.js storefront and account experience. Firebase provides identity and application-specific user/order/review data; Cloudinary stores uploaded profile images.

## User-facing areas

| Area | Route | Responsibility |
| --- | --- | --- |
| Home | `/` | Home/hero experience and collection/category links; GSAP animation |
| Authentication | `/auth` | Sign in, sign up, and password-reset UI |
| Collection listing | `/shop/[list]` | Products for a collection handle |
| Product details | `/shop/[list]/[id]` | Product data, variant/size selection, favourites, reviews, add-to-cart |
| Account | `/user` | Profile details, username/password actions, profile image |
| Orders | `/user/orders` | Orders saved from Shopify webhook, with status/progress display |
| My reviews | `/user/reviews` | The signed-in user's submitted reviews and delete actions |

Shared layout components include the header, cart drawer, favourites panel, global error toast, and client-side user initialization.

## Main capabilities and service ownership

- **Shopify Storefront API:** public collection/product data and cart creation that returns a Shopify checkout URL.
- **Shopify Admin API:** variant inventory lookup during checkout preparation.
- **Firebase Authentication:** account credentials and identity.
- **Firebase Admin SDK:** server-side verification of session cookies and access to Firestore.
- **Firestore:** user profile metadata, favourite product IDs, order records, product review aggregates, and per-user reviews.
- **Cloudinary:** profile image storage.
- **Zustand:** client-side state for cart, user, favourites, review UI, overlays, and errors.

## Boundaries and assumptions

The project is not a standalone payment processor. Checkout is delegated to Shopify using a generated checkout URL. Order history depends on the Shopify `ORDERS_CREATE` webhook reaching `/api/webhook/orders` and associating the order with a user through a `user_id` note attribute.

The supplied ZIP omits `public/`, so references to locally stored visual assets cannot be fully verified from this snapshot. The code should be treated as the source of truth for implemented behavior; this document does not imply that every integration has been tested against live credentials.
