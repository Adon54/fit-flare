# Shopify and GraphQL Integration

## Clients

`services/graphqlFetch.ts` creates `GQLFetch`, a `graphql-request` client targeting the Shopify Storefront API endpoint:

`https://fit-flare-com.myshopify.com/api/2025-07/graphql.json`

It authenticates with `SHOPIFY_STOREFRONT_TOKEN`.

`services/graphqlAdmin.ts` creates `GQLAdmin`, targeting the Admin GraphQL endpoint:

`https://fit-flare-com.myshopify.com/admin/api/2025-07/graphql.json`

It authenticates with `SHOPIFY_ACCESS_TOKEN`. The Admin client is used for inventory checks and must only be used server-side.

Both clients use a fixed Shopify store domain and API version in source. Update these deliberately if the store or API version changes.

## GraphQL documents

| File | Operation | Use |
| --- | --- | --- |
| `request/category.gql` | Query collections | `/api/category` |
| `request/collection.gql` | Query collection by handle and products | `/api/collection?title=...` |
| `request/product.gql` | Query product by Shopify GID | `/api/product?id=...` |
| `request/favourite.gql` | Query nodes by IDs | `/api/favourites` |
| `request/inventory.gql` | Query variant inventory | `/api/auth/checkout` using Admin API |
| `request/checkout.gql` | `cartCreate` mutation | `/api/auth/checkout` |
| `request/review-on.gql` | Query product type/title/image | `/api/auth/my-reviews` |
| `request/webhook.gql` | Create order webhook subscription | Administrative setup example; callback URL is currently a placeholder |

## Product and collection retrieval

`/api/category` reads the collection query and maps returned collection edges to IDs, handles, and titles. It currently slices off the first and last collection in the returned list; preserve or change that only if it matches the store's intended ordering.

`/api/collection` requires a `title` query parameter, but the value is passed as a Shopify collection **handle**. The naming can be confusing: callers should pass the handle, not the human-readable title.

`/api/product` requires an `id` query parameter containing a Shopify Product GID such as `gid://shopify/Product/...`.

The collection and product queries request up to 10 products/variants per query. Pagination beyond those limits is not implemented in these documents.

## Checkout creation

`/api/auth/checkout` accepts the selected cart items, validates that quantities are numeric and not negative, and queries Admin API inventory for each variant. If the requested quantity exceeds the returned availability, it responds with HTTP 409 and details about the limited variant and stock.

If the stock check passes, it sends a Storefront `cartCreate` mutation. Each line includes the merchandise variant ID, quantity, and line attributes for `size` and `image`. The cart includes a `user_id` attribute. The response contains `checkoutUrl` for the client to open.

Inventory is checked before cart creation, but stock can change between the check and checkout. Shopify remains responsible for final checkout validation.

## Favourites

The browser stores favourite product IDs for the signed-in user. `/api/favourites` uses `request/favourite.gql` to hydrate those IDs with title, featured image, and minimum variant price.

## Webhook setup

The implemented handler is `POST /api/webhook/orders`. The sample `request/webhook.gql` currently contains `https://yourdomain.com/api/webhooks/orders/create`, which does not match that route. Update the subscription callback to the deployed URL `/api/webhook/orders` before creating the subscription.

The webhook uses `SHOPIFY_WEBHOOK_SECRET` to verify Shopify's `x-shopify-hmac-sha256` signature. See [Data Model](DATA_MODEL.md) for the stored order format and [Troubleshooting](TROUBLESHOOTING.md) for verification concerns.
