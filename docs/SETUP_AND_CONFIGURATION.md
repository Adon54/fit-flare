# Setup and Configuration

## Prerequisites

- Node.js version compatible with the installed Next.js 16 release
- npm
- A Shopify store with Storefront API and Admin API access
- Firebase project with Authentication and Firestore configured
- Cloudinary account for profile-image uploads

## Install and run

```bash
npm install
npm run dev
```

For production build verification:

```bash
npm run build
npm run start
```

The repository's `lint` script is `next lint`; because the project declares Next.js 16, confirm that this command is supported in the installed version and adjust the script/configuration if needed.

## Environment variables

Create `.env.local` in the project root. Add your own values; never copy real secrets into documentation or commit the file.

| Variable | Used for | Exposure |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase client config | Public/client |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase client config | Public/client |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase client config | Public/client |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | JSON service account used by Firebase Admin | Secret/server only |
| `SHOPIFY_STOREFRONT_TOKEN` | Storefront GraphQL API | Secret/server configuration |
| `SHOPIFY_ACCESS_TOKEN` | Admin GraphQL API, including inventory | Secret/server only |
| `SHOPIFY_WEBHOOK_SECRET` | Verify order webhook HMAC | Secret/server only |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary configuration | Configuration |
| `CLOUDINARY_API_KEY` | Cloudinary API | Server configuration |
| `CLOUDINARY_API_SECRET` | Cloudinary API | Secret/server only |
| `COOKIE_NAME` | Cookie name read by middleware | Configuration |

`FIREBASE_SERVICE_ACCOUNT_KEY` is parsed as JSON by `services/firebaseAdmin.ts`; its value must be a valid JSON string containing the service account fields used in code (`project_id`, `client_email`, `private_key`). In hosting dashboards, multiline private keys often need newline escaping handled correctly.

## External service setup

### Firebase

1. Enable Email/Password authentication.
2. Create/choose the Firestore database.
3. Create a service account for server-side Firebase Admin access.
4. Configure the client values and server service-account JSON.
5. Review Firestore rules and IAM permissions.

### Shopify

1. Confirm the store domain and API version in `services/graphqlFetch.ts` and `services/graphqlAdmin.ts`.
2. Configure the Storefront token and Admin access token.
3. Ensure product variants have inventory tracking configured as expected by `request/inventory.gql`.
4. Configure an `ORDERS_CREATE` webhook to the deployed `/api/webhook/orders` URL and set `SHOPIFY_WEBHOOK_SECRET`.
5. Test the checkout/order association: the webhook expects `user_id` in `order.note_attributes`.

### Cloudinary

Configure the cloud name, API key, and API secret. The upload code stores images under the `profile-images` folder.

## Production checklist

- Set HTTPS and secure cookie behavior.
- Align `COOKIE_NAME` with the actual cookie name set by `/api/session/login`.
- Verify webhook URL and HMAC secret against the exact Shopify webhook subscription.
- Confirm the deployed artifact includes `request/*.gql`.
- Verify API tokens are server-only and not exposed through client bundles.
- Test login, logout, product checkout, order webhook, profile upload, review eligibility, and review pagination with test accounts.
- Run `npm run build` in the deployment environment.
- Keep secrets out of Git and rotate any credential that was accidentally committed.
