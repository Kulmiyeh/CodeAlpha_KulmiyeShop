# kulmiyeShop

A modern, minimal e-commerce app built with **React + Vite + Tailwind CSS** on the frontend and **Supabase** (Postgres + Auth) on the backend.

> Auth, products, orders and user profiles are all persisted in your own Supabase project. Products are seeded once from the free [DummyJSON](https://dummyjson.com) catalog.

![kulmiyeShop preview](https://dummyjson.com/image/600x300/1e293b/ffffff?text=kulmiyeShop)

## ✨ Features

- **11 pages**: Home, Products, Product Details, Cart, Checkout, Login, Register, Profile, Order Success, Wishlist, 404
- **Supabase Auth**: register / login / logout with real sessions, protected routes
- **Postgres-backed**: `products`, `orders`, `order_items`, `wishlist_items`, `profiles` tables with Row Level Security
- **Cart** with add/remove/update quantity, clear, subtotal/shipping/tax/total (kept client-side via `localStorage`)
- **Wishlist** with persistence
- **Dark mode** toggle (class-based, persisted)
- **Toast notifications**, **loading skeletons**
- **Search**, **category filter**, **sort**, and **pagination**
- **Order history** loaded from the database per-user
- Reusable UI primitives: `Button`, `Input`, `Modal`, `Loader`, `ProductCard`, `ProductGrid`, `CartItem`, `ProtectedRoute`, etc.

## 🗂 Folder structure

```
src/
├── components/       # Reusable UI components (Navbar, Footer, ProductCard, …)
├── pages/            # Route-level pages
├── context/          # Context providers (Auth, Cart, Wishlist, Theme, Toast)
├── hooks/            # Reusable hooks (useLocalStorage)
├── lib/              # External clients (supabase.js)
├── data/             # Static data (featured categories)
├── layouts/          # Layout shells (MainLayout)
├── routes/           # Router configuration (AppRoutes)
├── utils/            # api.js (products), orders.js, format helpers
├── App.jsx
└── main.jsx
supabase/
├── schema.sql        # Tables + RLS policies (run in Supabase SQL editor)
└── seed.mjs          # One-off products seed script (DummyJSON → Supabase)
```

## 🚀 Quick start

### Prerequisites

- **Node.js** ≥ 18 (Node 20+ recommended)
- **npm** ≥ 9 (or `pnpm` / `yarn` / `bun`)

### 1. Install

```bash
git clone <your-repo-url> kulmiyeshop
cd kulmiyeshop
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project** (free plan is fine).
2. Open **Project Settings → API** and copy the **Project URL** and **anon public key**.
3. (Optional but recommended for a demo) go to **Authentication → Providers → Email** and **disable "Confirm email"** so signups are instant.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### 4. Run the database migrations

Open your Supabase project → **SQL editor → New query**, paste the contents of
[`supabase/schema.sql`](./supabase/schema.sql), and run it. This creates the
tables, RLS policies, and sign-up trigger.

### 5. Seed the products table

From **Project Settings → API**, also copy the **`service_role` secret** (keep
it secret — it bypasses RLS). Then run:

```bash
SUPABASE_URL=https://xxxxx.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=eyJ... \
node supabase/seed.mjs
```

This fetches the ~200 DummyJSON products and upserts them into your
`public.products` table.

### 6. Run the dev server

```bash
npm run dev
```

Vite will start the app at [http://localhost:5173](http://localhost:5173).

### Available scripts

| Command           | What it does                               |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Start the Vite dev server                  |
| `npm run build`   | Build for production into `dist/`          |
| `npm run preview` | Preview the production build locally       |
| `npm run lint`    | Run ESLint across the project              |

## 🧪 Try it locally

1. Open [http://localhost:5173](http://localhost:5173).
2. Click **Sign up** to create a real account — a row is inserted into your
   Supabase `auth.users` + `public.profiles` tables.
3. Browse products, search, filter by category, add items to the cart and wishlist.
4. Click **Proceed to checkout**, fill in the shipping and (fake) payment forms, and place the order. A new row is inserted into `public.orders` with line items in `public.order_items`.
5. Visit **My account → Order history** to see your past orders, loaded from Supabase.

> Cart and wishlist are kept in `localStorage` (keys prefixed with `shopwave:`) since they don't need a server round-trip.

## 🎨 Customizing the theme

Tailwind's config lives in [`tailwind.config.js`](./tailwind.config.js). The brand palette is exposed as `brand-50 … brand-900`. Dark mode is class-based — toggled via the button in the navbar and persisted in `localStorage` under `shopwave:theme`.

## 🗄 Database schema

The Supabase schema lives in [`supabase/schema.sql`](./supabase/schema.sql):

| Table            | Purpose                                             |
| ---------------- | --------------------------------------------------- |
| `profiles`       | Extends `auth.users` with `name`, `email`, etc.    |
| `products`       | Seeded catalog. Publicly readable.                  |
| `orders`         | One row per placed order. Owner-only (RLS).        |
| `order_items`    | Line items per order. Owner-only (via join).       |
| `wishlist_items` | Per-user favourites. Owner-only (RLS).             |

All tables have Row Level Security enabled so users can only see and write
their own data via the anon key. A trigger on `auth.users` auto-creates the
matching `profiles` row on sign-up.

## 🔌 Swap the backend

If you don't want Supabase, [`src/utils/api.js`](./src/utils/api.js) and
[`src/utils/orders.js`](./src/utils/orders.js) are the only places that touch
the database. Replace them with fetches to your own REST / GraphQL backend —
the shape returned to the UI (`{ products, total }`, `{ id, items, total, … }`)
is documented in those files. If `VITE_SUPABASE_URL` is not set, the product
API automatically falls back to [DummyJSON](https://dummyjson.com) so the app
still renders.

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

- Authentication is real (Supabase Auth, email + password, JWT sessions). For production you'll want to re-enable email confirmation, add rate limiting, and consider OAuth providers.
- Checkout does not process real payments — the payment form is UI-only.
- When deploying, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build-time environment variables on your host (Vercel / Netlify / Cloudflare Pages all support this).
- Product data is fetched from [DummyJSON](https://dummyjson.com). No API key is required.

## 📄 License

MIT — free to use for learning, portfolios, and hacking.
