# Authentication and Authorization

## Client-side Firebase Authentication

`services/firebaseClient.ts` initializes the Firebase client app once and exports `auth`, `db`, and `storage`. It reads the public Firebase configuration from `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, and `NEXT_PUBLIC_FIREBASE_PROJECT_ID`.

`services/auth.ts` implements:

- `signup(email, password, username)`: creates a Firebase user, sets the display name, obtains an ID token, creates the server session, loads profile data, and posts initial profile data.
- `login(email, password)`: signs in, obtains an ID token, creates the server session, and loads the user profile.
- `changePassword(currentPassword, newPassword)`: reauthenticates the current user before updating the password.
- `updateDisplayName(username)`: updates Firebase Auth display name.
- `logout()`: signs out on the client, calls the server logout endpoint, and clears user/favourite state.
- `forgetPassword(email)`: requests Firebase's password-reset email.

Firebase error codes are mapped to friendlier user-facing messages for common cases.

## Server-side Firebase Admin

`services/firebaseAdmin.ts` initializes Firebase Admin once using the JSON service-account value in `FIREBASE_SERVICE_ACCOUNT_KEY`. It exports `adminAuth` and `adminDB`.

`app/api/session/login/route.ts` accepts an ID token, creates a Firebase session cookie with a two-week expiry, and sets an HTTP-only cookie. `app/api/session/logout/route.ts` expires a cookie named `session`.

## Middleware

`middleware.ts` applies to `/user/:path*` and `/api/auth/:path*`. It verifies the configured session cookie with `adminAuth.verifySessionCookie(token, true)`. Account page requests without a valid session redirect to `/auth`; protected API requests return 401 JSON. For authenticated API requests it adds `x-auth-user-id` to the forwarded request headers.

The webhook route `/api/webhook/orders` and public catalog/review-stat routes are not covered by this matcher. The webhook uses its own HMAC verification.

## Profile and account actions

The account page uses protected endpoints to retrieve profile data and upload a profile photo. The image endpoint validates the uploaded file, checks its dimensions, removes the prior Cloudinary asset when available, uploads the replacement, updates the Firebase Auth photo URL, and stores a Cloudinary public ID in Firestore.

## Security checklist

- Keep `FIREBASE_SERVICE_ACCOUNT_KEY`, `SHOPIFY_ACCESS_TOKEN`, `SHOPIFY_WEBHOOK_SECRET`, and Cloudinary API credentials server-only.
- Set the same cookie name in the login route and middleware. The login route currently hardcodes `session`; middleware reads `COOKIE_NAME` (falling back to `fs_auth`). Unless `COOKIE_NAME=session` is configured or the code is aligned, middleware may not see the cookie created at login.
- The login route currently sets `secure: false`. Use secure cookies over HTTPS in production.
- Consider validating `Origin`/CSRF protections for cookie-authenticated mutations.
- Avoid logging sensitive user records or authentication-related information in production.
- Review cookie expiry, logout/revocation behavior, and session invalidation policy for the intended threat model.
