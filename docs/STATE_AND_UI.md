# Client State and UI

## Zustand stores

| Store | File | Purpose |
| --- | --- | --- |
| Cart | `lib/cart.ts` | Cart items, quantity/price changes, checked items, local persistence |
| User | `lib/user.ts` | Current user, favourite IDs, favourite-related UI flags |
| Favourites | `lib/fav.ts` | Product summary objects for favourites |
| Reviews | `lib/review.ts` | Current rating stats, selected star state, review visibility |
| Show/hide | `lib/showhide.ts` | Cart/favourites/notification overlays and checkout notice |
| Error | `lib/error.ts` | Global error message state |

The cart uses Zustand's `persist` middleware with storage key `cart-storage`, so cart data survives reloads in the browser. Other stores are in-memory unless the application code adds persistence elsewhere.

## Cart item shape

A cart item contains `vId`, `title`, `image`, `singlePrice`, `totalPrice`, `size`, `quantity`, and `checked`. Cart identity is treated as the combination of variant ID and size in `addItem`; other actions commonly identify items by variant ID, so verify behavior if the same variant can exist in multiple sizes.

The cart component posts checked items to `/api/auth/checkout`. The server returns a Shopify checkout URL, and the UI's notice component handles checkout-related follow-up behavior.

## Product page

`ProductDetails.tsx` fetches product data from `/api/product`, manages selected variant/size/image/quantity, adds items to the cart store, and integrates favourite and review state. Product reviews are rendered through `ProductReviews.tsx` and `Review.tsx`.

`ProductsOverview.tsx` fetches a collection through `/api/collection` and loads aggregate review stats for the listed products.

## User initialization

`UserInit.tsx` requests `/api/auth/user-data` when mounted and uses the result to populate the user and favourites stores. Since this endpoint is protected, an unauthenticated request can return 401; the initializer should treat that as an expected signed-out state rather than an application failure.

## Shared UI

- `Header.tsx`: navigation and overlay toggles.
- `Cart.tsx`: cart UI and checkout action.
- `favourites.tsx`: favourites drawer/panel.
- `Notice.tsx`: checkout notice.
- `Error.tsx`: global error toast.
- `Progress.tsx`: estimated order progress display.
- `Loader.tsx`: loading state.
- `Main.tsx`: route-aware layout class.

## Animation and styling

The home page uses GSAP with `@gsap/react`; component styles are organized under `styles/` and global styles live in `app/globals.css`. The archive does not include `public/`, so this package cannot verify all image/video references or final visual rendering.
