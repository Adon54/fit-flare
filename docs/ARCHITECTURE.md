# Architecture and Request Flows

## High-level structure

```text
Browser
  ├─ Next.js pages and React components
  ├─ Zustand stores (cart, user, favourites, review UI, overlays, errors)
  └─ /api/* Route Handlers
       ├─ Shopify Storefront GraphQL client
       ├─ Shopify Admin GraphQL client (inventory)
       ├─ Firebase Admin (session verification, Firestore, user records)
       └─ Cloudinary (profile images)

Shopify ── ORDERS_CREATE webhook ──> /api/webhook/orders ──> Firestore
Firebase Client SDK ── email/password auth ──> Firebase Authentication
```

## Page rendering

The application uses the Next.js App Router under `app/`. `app/layout.tsx` defines the root layout and mounts shared client components. The collection and product route pages are asynchronous page components that pass route parameters to their respective views; much of the interactive storefront behavior is in client components.

`components/Main.tsx` selects a different main wrapper class for `/shop` paths versus other routes.

## Request handling conventions

Most route handlers are wrapped in `catchHandler` from `services/wrapper.ts`. It catches thrown errors, logs them, and returns a generic JSON response with HTTP 500. The Shopify order webhook is not wrapped by this helper because it implements its own raw-body signature validation and response flow.

Some routes read `.gql` query files at runtime with `fs.readFileSync(path.join(process.cwd(), 'request/...'), 'utf8')`. Deployments therefore need to include the `request/` directory in the deployed project.

## Authentication flow

1. The client signs in or signs up with Firebase Authentication.
2. The client obtains a Firebase ID token.
3. The client posts the token to `/api/session/login`.
4. The server verifies the ID token while creating a Firebase session cookie and sets an HTTP-only cookie.
5. Middleware verifies the session cookie with Firebase Admin for `/user/:path*` and `/api/auth/:path*`.
6. For protected API routes, middleware forwards the verified UID as the `x-auth-user-id` request header.
7. Protected handlers use that UID to access the current user's Firestore records.

The cookie name must be consistent between the login route and middleware; see [Troubleshooting](TROUBLESHOOTING.md).

## Checkout and order flow

1. The cart is maintained in a persisted Zustand store.
2. The cart UI sends selected items to `/api/auth/checkout`.
3. The route checks quantities and queries Shopify Admin inventory for each variant.
4. If stock appears sufficient, the route creates a Storefront API cart with line attributes (size and image) and a cart-level `user_id` attribute.
5. The browser is given Shopify's `checkoutUrl` and can continue checkout on Shopify.
6. Shopify sends an order-created webhook to `/api/webhook/orders`.
7. The webhook verifies the HMAC, extracts the `user_id` note attribute, maps line items, and stores the order in `users/{uid}/orders/{orderId}`.
8. The account order page reads those Firestore order documents and displays progress timestamps.

The cart-level attribute and the webhook's expected `note_attributes` must be correctly propagated by the Shopify checkout configuration. Verify this end-to-end in a test store.

## Review flow

1. Product review UI requests review statistics and review pages from public API routes.
2. The protected review endpoint checks that the user has an order containing the product and that the order's `receiveAt` timestamp has passed.
3. The review is stored at `reviews/{productId}/user_reviews/{uid}`.
4. The aggregate at `reviews/{productId}` stores total ratings, total review count, and average rating.
5. Account review pages combine the user's Firestore review with product title/image/type fetched from Shopify.
