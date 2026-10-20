# Troubleshooting and Verification Notes

These notes are based on static inspection of the supplied source archive. They are not proof that a production deployment currently has these problems; verify each item against the deployed environment and intended behavior.

## 1. Session cookie name mismatch

`app/api/session/login/route.ts` sets a cookie literally named `session`. `middleware.ts` reads `process.env.COOKIE_NAME` and otherwise falls back to `fs_auth`. Set `COOKIE_NAME=session` or change both sides to use one shared constant. Otherwise, successful login may still be followed by redirects/401 responses.

## 2. Production cookie security

The login route sets `secure: false`. Production cookies served over HTTPS should normally use `secure: true`. Review same-site policy and CSRF protections for cookie-authenticated state-changing routes as well.

## 3. Webhook callback path mismatch

The implementation is `app/api/webhook/orders/route.ts`, corresponding to `/api/webhook/orders`. `request/webhook.gql` contains a placeholder callback URL ending in `/api/webhooks/orders/create`. Replace the placeholder with the real deployed URL and subscribe to the intended topic.

## 4. Webhook identity association

The checkout mutation creates a cart-level attribute named `user_id`; the webhook reads `order.note_attributes`. Verify that Shopify carries the value through checkout into the order's note attributes. If it does not, orders will be acknowledged but not saved to a user subcollection.

## 5. Profile image replacement ID

The image upload route reads `user.publicId` when deleting an old image but writes the new value to `photoPublicId`. If this is not intentional, align the field names so the old Cloudinary asset can be found for deletion. The source also enforces a 2 MiB size limit, while one response message says 5 MB; align the message and actual limit.

## 6. Review pagination with no results

`app/api/reviews/route.ts` reads data from the last snapshot document without first checking whether the snapshot is empty. If a product has no reviews (or a filter yields none), the route may throw. Handle an empty result explicitly and return an empty review list with a null cursor.

## 7. Cart item identity

The cart's `addItem` checks variant ID plus size, while quantity and price mutation functions locate by variant ID only. If the same variant ID can be represented under more than one size, actions may update the wrong entry. Consider using a stable composite key consistently.

## 8. Inventory response assumptions

Checkout reads the first inventory level and first quantity entry directly. Confirm that the variant always has an inventory level and that the response matches the assumed shape; missing inventory data could throw and produce a generic 500.

## 9. Review aggregate consistency

Aggregate rating totals are read and updated in separate operations. Concurrent review submissions can race. A Firestore transaction or a carefully designed aggregation strategy would improve consistency.

## 10. Webhook robustness and security

The webhook compares HMAC strings with ordinary string comparison and assumes expected fields such as `note_attributes`, `line_items`, and `properties` exist. Validate the request structure and use a timing-safe comparison where appropriate. Also design for Shopify retries and idempotent order writes.

## 11. Public assets are missing from this archive

This source snapshot excludes `public/`. If the application references `/...` assets from that directory, those files will be absent in local testing until copied back from the original project. This does not prevent source-level documentation but can affect visual completeness.

## 12. Build/lint checks

Run `npm run build`. The package's lint script invokes `next lint`; check whether that command is supported by the installed Next.js 16 version. Resolve TypeScript/build issues before deployment rather than relying solely on development mode.

## 13. General debugging sequence

1. Check browser Network tab for the failing route and status code.
2. Check the terminal/server logs for `catchHandler` errors.
3. Confirm environment variable names and deployment values.
4. Test the external integration independently (Shopify tokens, Firebase service account, Cloudinary credentials).
5. Confirm protected requests include the expected session cookie and that middleware adds `x-auth-user-id`.
6. Verify the actual webhook subscription URL and Shopify delivery logs.
