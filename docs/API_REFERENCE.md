# API Reference

All paths are relative to the app origin. JSON shapes below describe the intent visible in source; error cases and exact response details may vary by handler.

## Public catalog and review endpoints

| Method | Path | Purpose | Inputs |
| --- | --- | --- | --- |
| GET | `/api/category` | Fetch selected Shopify collections | None |
| GET | `/api/collection?title={handle}` | Fetch collection product edges | `title` is used as a collection handle |
| GET | `/api/product?id={productGid}` | Fetch one Shopify product | Shopify Product GID |
| POST | `/api/favourites` | Hydrate favourite product IDs from Shopify | JSON containing IDs |
| POST | `/api/review-stats` | Fetch aggregate review stats for multiple product IDs | JSON `{ "ids": [...] }` |
| POST | `/api/reviews?id={productId}` | Fetch paginated reviews, optionally filtered by rating | JSON may contain `rate` and `cursor` |

## Protected account endpoints

These endpoints are covered by middleware and expect a valid session cookie. Middleware forwards the authenticated UID in `x-auth-user-id`.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/checkout` | Validate inventory and create Shopify cart; returns `checkoutUrl` |
| GET | `/api/auth/user-data` | Return current user profile, notifications, and favourite IDs |
| POST | `/api/auth/upload-data` | Initialize user Firestore metadata |
| POST | `/api/auth/upload-image` | Upload profile image to Cloudinary and update user profile |
| GET | `/api/auth/orders` | Read current user's Firestore order documents |
| GET | `/api/auth/my-reviews` | Return current user's reviews enriched with Shopify product data |
| GET | `/api/auth/review-stats?id={productId}` | Check whether the user purchased/reviewed a product |
| POST | `/api/auth/review?id={productId}` | Create/update/delete a review, subject to purchase/receipt checks |

### Review submission body

The protected review endpoint reads JSON fields including `rating`, `comment`, `name`, `photo`, and an optional `delete` flag. It checks for an order containing the product ID and checks the stored `receiveAt` value before allowing a new/updated review.

## Session endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/session/login` | Accept `{ "token": "<Firebase ID token>" }`, create session cookie |
| POST | `/api/session/logout` | Expire the `session` cookie |

These endpoints are not under the `/api/auth` middleware matcher. The login handler relies on Firebase Admin to create a session cookie from the submitted ID token.

## Shopify webhook

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/webhook/orders` | Verify Shopify HMAC and save order to Firestore |

The webhook expects the raw request body and `x-shopify-hmac-sha256` header. It extracts a `user_id` entry from `order.note_attributes`; if no user ID is present, it returns HTTP 200 without saving the order.

## Error handling

Most routes use `catchHandler`, which logs the thrown error and responds with `{ "error": "internal_server_error" }` and status 500. Validation failures return route-specific 400, 401, 403, or 409 responses.

## API caveats to review

- The public review listing route assumes the query returns at least one document before reading `snap.docs.at(-1).data()`. An empty result may throw instead of returning an empty list.
- Validate required `id` values and body schemas consistently; several routes assume expected fields exist.
- Review-stat responses can include missing aggregate documents, so the UI should handle null/undefined entries.
- Consider rate limiting and abuse controls for public review reads and mutations.
