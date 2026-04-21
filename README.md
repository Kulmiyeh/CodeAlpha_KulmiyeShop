# ShopWave

A modern, minimal e-commerce starter built with **React + Vite + Tailwind CSS**. ShopWave ships with everything you need for a small storefront: product browsing, search, filters, cart, checkout, authentication, wishlist, dark mode, toasts, and order history — all in a clean, responsive UI.

> Products are sourced from the free [DummyJSON](https://dummyjson.com) public API.

![ShopWave preview](https://dummyjson.com/image/600x300/1e293b/ffffff?text=ShopWave)

## ✨ Features

- **Home, Products, Product Details, Cart, Checkout, Login, Register, Profile, Order Success, Wishlist, 404** pages
- **Auth** (mock, stored in `localStorage`): register, login, logout, protected routes
- **Cart** with add/remove/update quantity, clear, subtotal/shipping/tax/total
- **Wishlist** with persistence
- **Dark mode** toggle (class-based, persisted)
- **Toast notifications**
- **Loading skeletons** on product grids
- **Search**, **category filter**, **sort**, and **pagination**
- **Order history** persisted per-user
- Reusable UI primitives: `Button`, `Input`, `Modal`, `Loader`, `ProductCard`, `ProductGrid`, `CartItem`, `ProtectedRoute`, etc.

## 🗂 Folder structure

```
src/
├── components/       # Reusable UI components (Navbar, Footer, ProductCard, …)
├── pages/            # Route-level pages
├── context/          # Context providers (Auth, Cart, Wishlist, Theme, Toast)
├── hooks/            # Reusable hooks (useLocalStorage)
├── data/             # Static data (featured categories)
├── layouts/          # Layout shells (MainLayout)
├── routes/           # Router configuration (AppRoutes)
├── utils/            # api, format helpers, storage
├── App.jsx
└── main.jsx
```

## 🚀 Quick start

### Prerequisites

- **Node.js** ≥ 18 (Node 20+ recommended)
- **npm** ≥ 9 (or `pnpm` / `yarn` / `bun`)

### Installation

```bash
# 1. clone the repo (or copy this folder)
git clone <your-repo-url> shopwave
cd shopwave

# 2. install dependencies
npm install
```

### Run the dev server

```bash
npm run dev
```

Vite will start the app at [http://localhost:5173](http://localhost:5173) with hot-module reload.

### Available scripts

| Command           | What it does                               |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Start the Vite dev server                  |
| `npm run build`   | Build for production into `dist/`          |
| `npm run preview` | Preview the production build locally       |
| `npm run lint`    | Run ESLint across the project              |

## 🧪 Try it locally

1. Open [http://localhost:5173](http://localhost:5173).
2. Click **Sign up** to create a demo account (stored in your browser's `localStorage`).
3. Browse products, search, filter by category, add items to the cart and wishlist.
4. Click **Proceed to checkout**, fill in the shipping and (fake) payment forms, and place the order.
5. Visit **My account → Order history** to see your past orders.

> All user data lives in `localStorage` under keys prefixed with `shopwave:`. Clear it from your browser's DevTools to reset.

## 🎨 Customizing the theme

Tailwind's config lives in [`tailwind.config.js`](./tailwind.config.js). The brand palette is exposed as `brand-50 … brand-900`. Dark mode is class-based — toggled via the button in the navbar and persisted in `localStorage` under `shopwave:theme`.

## 🔌 Swap the product API

The product API is abstracted in [`src/utils/api.js`](./src/utils/api.js). Replace the `BASE_URL` (or the whole module) with your own backend to plug in a real product feed — the shape matches DummyJSON's response.

## ☁️ Deployment

Because this is a pure static Vite build, you can deploy it anywhere that serves static files.

### Build

```bash
npm run build
```

This produces a `dist/` folder ready to host.

### Vercel

```bash
npm i -g vercel
vercel
```

Follow the prompts — Vercel auto-detects Vite. Set the build command to `npm run build` and the output directory to `dist`.

### Netlify

Either connect the repo in the Netlify dashboard with:

- **Build command**: `npm run build`
- **Publish directory**: `dist`

…or deploy with the CLI:

```bash
npm i -g netlify-cli
netlify deploy --prod --dir=dist
```

### GitHub Pages

Add `"homepage": "https://<user>.github.io/<repo>"` to `package.json` and use a simple GitHub Actions workflow that runs `npm ci && npm run build` and uploads `dist/`.

### Any static host (S3, Cloudflare Pages, Render, Fly, etc.)

Upload the contents of `dist/` to the host of your choice. Make sure to configure the server to fall back to `index.html` for client-side routing (React Router).

## 📝 Notes & caveats

- Authentication is a **mock**: user records and passwords live in `localStorage` in cleartext. It is fine for demos and local development, but **do not use as-is in production**.
- Checkout does not process real payments — the UI is for demonstration purposes only.
- Product data is fetched from [DummyJSON](https://dummyjson.com). No API key is required.

## 📄 License

MIT — free to use for learning, portfolios, and hacking.
