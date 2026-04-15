# SHAPE Frontend

This is the frontend for the SHAPE FYP system, built with React and Vite.

## Main Features

- Product browsing with category filters
- Shopping cart and checkout flow
- Login/registration with role-aware UI
- User profile, order history, and reviews
- Admin dashboard for orders, products, and stats
- Multi-language support (English, Traditional Chinese, Simplified Chinese)

## Tech Stack

- React
- Vite
- React Router
- i18next

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm run dev
```

3. Build for production:

```bash
npm run build
```

## Notes

- API requests use `/api/*` paths and are expected to be proxied to the backend.
- Static assets are stored under `public/`.
