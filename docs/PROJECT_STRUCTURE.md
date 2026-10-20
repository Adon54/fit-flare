# Project Structure

The following describes the files present in the supplied archive. The `public/` directory was not included.

```text
app/
  api/
    auth/
      checkout/route.ts
      my-reviews/route.ts
      orders/route.ts
      review/route.ts
      review-stats/route.ts
      upload-data/route.ts
      upload-image/route.ts
      user-data/route.ts
    category/route.ts
    collection/route.ts
    favourites/route.ts
    product/route.ts
    review-stats/route.ts
    reviews/route.ts
    session/login/route.ts
    session/logout/route.ts
    webhook/orders/route.ts
  auth/page.tsx
  shop/[list]/page.tsx
  shop/[list]/[id]/page.tsx
  user/page.tsx
  user/orders/page.tsx
  user/reviews/page.tsx
  layout.tsx
  page.tsx
  globals.css
components/
lib/
request/
services/
styles/
types/
middleware.ts
next.config.js
package.json
tsconfig.json
```

## Directory responsibilities

- `app/`: App Router pages, root layout, global stylesheet, and Route Handlers.
- `app/api/`: server-side endpoints for Shopify data, checkout, authentication-related actions, account data, reviews, and webhooks.
- `components/`: reusable UI components and interactive storefront features.
- `lib/`: Zustand stores and client-side state actions.
- `request/`: GraphQL documents stored as `.gql` files and loaded by server routes.
- `services/`: configured external-service clients and server-side request wrapper.
- `styles/`: feature-specific CSS files for account, auth, cart, collection, errors, favourites, notices, orders, products, and reviews.
- `types/`: TypeScript contracts for cart items, favourites, products, reviews, and users.
- `middleware.ts`: checks session cookies for account pages and protected API paths.
- `next.config.js`, `tsconfig.json`, `package.json`: framework, compiler, and dependency configuration.

## Important components

| Component | Role |
| --- | --- |
| `header.tsx` | Shared header/navigation and toggles for overlays |
| `Cart.tsx` | Cart drawer, selection and checkout initiation |
| `favourites.tsx` | Favourites panel and product hydration |
| `ProductsOverview.tsx` | Collection listing and review-stat fetching |
| `ProductDetails.tsx` | Product detail/variant/size/cart interactions |
| `ProductReviews.tsx` | Review list and rating-filter/pagination UI |
| `Review.tsx` | Review display and submission/edit controls |
| `userInit.tsx` | Loads current user/favourites into client state |
| `Progress.tsx` | Order progress presentation |
| `Notice.tsx` | Checkout notice and related cart cleanup behavior |
| `Error.tsx` | Global error toast |
| `Main.tsx` | Route-aware main wrapper class |
| `Loader.tsx` | Loading UI |

## GraphQL document mapping

- `category.gql`: list collections.
- `collection.gql`: collection details and products.
- `product.gql`: product details and variants.
- `favourite.gql`: retrieve product summaries for selected product IDs.
- `inventory.gql`: Shopify Admin inventory levels for a variant.
- `checkout.gql`: create a Storefront cart and obtain checkout URL.
- `review-on.gql`: retrieve product title, type, and image for review history.
- `webhook.gql`: example/admin mutation for webhook subscription; its callback URL is a placeholder and does not match the implemented route as supplied.
