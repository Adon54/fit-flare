# Firestore Data Model

This is the data organization inferred from the supplied route handlers. The project does not include formal Firestore security rules or a schema migration system in the archive.

## User documents

### `users/{uid}`

The upload-data route initializes fields such as:

- `notifications`: array, initialized empty
- `favourites`: array, initialized empty
- `createdAt`: creation timestamp

The user-data endpoint combines Firebase Auth information (`uid`, `email`, display name, photo URL) with Firestore notifications and favourites.

The profile image endpoint stores `photoPublicId` in the Firestore user document and updates the Firebase Auth `photoURL`. Note that the image route reads `user.publicId` before deleting an old asset, while it writes `photoPublicId`; verify and align the field name if replacing old images is intended to work reliably.

### `users/{uid}/orders/{orderId}`

Orders are created by the Shopify order webhook. Fields include:

- `products`: line-item details, including `PVID` (product ID + variant ID), title, price, quantity, and any line-item properties
- `PIDS`: product IDs used to determine purchase eligibility for reviews
- `track`: estimated timestamps for confirmed, packaged, shipping, shipped, and delivery milestones
- `receiveAt`: estimated receipt timestamp used to gate review submission

The current webhook calculates estimated progress dates from order creation time. These are application estimates, not confirmed carrier tracking updates.

## Product reviews

### `reviews/{productId}`

Aggregate fields:

- `totalRatings`: sum of submitted rating values
- `totalReviews`: number of review documents
- `rating`: average rating

### `reviews/{productId}/user_reviews/{uid}`

A user's review document includes:

- `rating`
- `comment`
- `name`
- `photo`
- `createdAt`
- `paginationId`

The document ID is the Firebase UID, so the intended model is one review per user per product. The protected review endpoint updates an existing document or deletes it, then updates the aggregate document.

## Favourites

The user document's `favourites` array stores product IDs. Client state is initialized from `/api/auth/user-data`; the public `/api/favourites` route hydrates the IDs into Shopify product summary data.

## Consistency and reliability notes

- Aggregate review counters are updated as separate read/write operations, not a Firestore transaction. Concurrent reviews may produce inconsistent totals.
- The webhook uses `.set(orderData)` with the Shopify order ID as document ID. Consider idempotency handling and duplicate webhook delivery semantics.
- Review eligibility is based on product IDs in an order and a `receiveAt` timestamp; it is not currently tied to a specific fulfilled line item or actual delivery confirmation.
- Firestore security rules should prevent unauthorized direct client reads/writes. Server Admin SDK calls bypass Firestore rules, so each route must enforce authorization and validate input itself.
