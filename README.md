# Fit & Flare

Fit & Flare is a clothing-store web application built with the Next.js App Router, React, TypeScript, Shopify's Storefront and Admin GraphQL APIs, Firebase Authentication and Firestore, Cloudinary, and Zustand.

This repository snapshot includes the application source and configuration. The `public/` folder containing large image/video assets was intentionally excluded, so visual assets referenced by the application may be missing when running this snapshot.

## Features visible in the source

- Home page with category/collection navigation and GSAP animation.
- Shopify-backed collection and product pages.
- Product variants, size selection, cart management, and Shopify-hosted checkout.
- Firebase email/password authentication and a server-managed session-cookie flow.
- Account profile management and profile-image upload to Cloudinary.
- Favourites, order history/progress, and customer product reviews.
- Shopify order-created webhook that stores order details in Firestore.
- Zustand stores for cart, user/favourites, reviews, overlay visibility, and error notices.

See [`docs/PROJECT_OVERVIEW.md`](docs/PROJECT_OVERVIEW.md) for the feature map and [`docs/PROJECT_STRUCTURE.md`](docs/PROJECT_STRUCTURE.md) for the code layout.

## Technology stack

- Next.js 16 App Router, React 19, TypeScript
- Shopify GraphQL APIs through `graphql-request`
- Firebase Authentication, Firestore, Firebase Admin SDK
- Cloudinary image uploads
- Zustand state management and persistence
- GSAP / `@gsap/react` animation
- CSS files organized by feature

## Local setup

1. Install a compatible Node.js LTS release and npm.
2. Clone the repository and enter the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Create `.env.local` using the variable names listed in [`docs/SETUP_AND_CONFIGURATION.md`](docs/SETUP_AND_CONFIGURATION.md). Use your own credentials; do not commit secrets.
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000`.

Useful scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the built application |
| `npm run lint` | Configured as `next lint`; check compatibility with the installed Next.js version |

## Documentation

- [Project overview](docs/PROJECT_OVERVIEW.md)
- [Architecture and request flows](docs/ARCHITECTURE.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)
- [Shopify and GraphQL](docs/SHOPIFY_INTEGRATION.md)
- [Authentication and authorization](docs/AUTHENTICATION.md)
- [Firestore data model](docs/DATA_MODEL.md)
- [API reference](docs/API_REFERENCE.md)
- [State management and UI](docs/STATE_AND_UI.md)
- [Environment and deployment](docs/SETUP_AND_CONFIGURATION.md)
- [Troubleshooting and verification notes](docs/TROUBLESHOOTING.md)

## Important implementation notes

This documentation describes the code in the supplied archive, not an independently tested deployment. Review the verification notes before production use, especially the session-cookie name, production cookie settings, webhook configuration, and request validation. The source archive does not contain `.env.local`, `public/`, `node_modules/`, or `.next/`.
