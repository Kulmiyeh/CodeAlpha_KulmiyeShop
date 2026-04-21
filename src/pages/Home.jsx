import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../utils/api.js";
import ProductGrid from "../components/ProductGrid.jsx";
import { FEATURED_CATEGORIES } from "../data/categories.js";

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    api
      .getProducts({ limit: 8 })
      .then((data) => {
        if (cancelled) return;
        setFeatured(data.products || []);
      })
      .catch(() => {
        if (cancelled) return;
        setFeatured([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-20">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-white dark:from-brand-900/20 dark:via-slate-950 dark:to-slate-950" />
        <div className="container-page grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div className="space-y-6">
            <span className="chip bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
              New season · 2026
            </span>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              Shop smarter.
              <br />
              Live{" "}
              <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
                beautifully.
              </span>
            </h1>
            <p className="max-w-lg text-base text-slate-600 dark:text-slate-300 sm:text-lg">
              Curated essentials, thoughtful design and everyday prices. Discover
              the things you'll love — all in one modern storefront.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Shop now
              </Link>
              <Link to="/products?category=laptops" className="btn-secondary">
                Browse laptops
              </Link>
            </div>
            <dl className="mt-4 grid max-w-md grid-cols-3 gap-6 pt-4 text-left">
              <div>
                <dt className="text-2xl font-bold text-slate-900 dark:text-white">
                  10k+
                </dt>
                <dd className="text-xs text-slate-500 dark:text-slate-400">
                  Products
                </dd>
              </div>
              <div>
                <dt className="text-2xl font-bold text-slate-900 dark:text-white">
                  4.9★
                </dt>
                <dd className="text-xs text-slate-500 dark:text-slate-400">
                  Customer rating
                </dd>
              </div>
              <div>
                <dt className="text-2xl font-bold text-slate-900 dark:text-white">
                  Free
                </dt>
                <dd className="text-xs text-slate-500 dark:text-slate-400">
                  Shipping over $100
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative hidden md:block">
            <div className="absolute -left-10 -top-10 h-52 w-52 rounded-full bg-brand-200/60 blur-3xl dark:bg-brand-500/20" />
            <div className="absolute -bottom-10 -right-10 h-52 w-52 rounded-full bg-rose-200/70 blur-3xl dark:bg-rose-500/20" />
            <div className="relative grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="card aspect-[4/5] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=60"
                    alt="Sneakers"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="card aspect-square overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=600&q=60"
                    alt="Headphones"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="mt-10 space-y-4">
                <div className="card aspect-square overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=600&q=60"
                    alt="Bag"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="card aspect-[4/5] overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1580927752452-89d86da3fa0a?auto=format&fit=crop&w=600&q=60"
                    alt="Watch"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Shop by category
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Explore our most popular collections.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 sm:inline"
          >
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="card flex flex-col items-center gap-2 p-5 text-center transition hover:-translate-y-0.5 hover:shadow-card"
            >
              <span className="text-3xl" aria-hidden>
                {cat.emoji}
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {cat.title}
              </span>
              <span className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                {cat.description}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Trending now
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Hand-picked products our customers love.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden text-sm font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 sm:inline"
          >
            Browse all →
          </Link>
        </div>
        <ProductGrid products={featured} loading={loading} skeletonCount={8} />
      </section>

      <section className="container-page">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: "🚚",
              title: "Fast delivery",
              text: "Tracked shipping on every order.",
            },
            {
              icon: "🔒",
              title: "Secure payments",
              text: "Your data stays protected.",
            },
            {
              icon: "↩️",
              title: "Easy returns",
              text: "30-day hassle-free policy.",
            },
            {
              icon: "💬",
              title: "24/7 support",
              text: "We're here whenever you need us.",
            },
          ].map((feature) => (
            <div key={feature.title} className="card p-5">
              <div className="mb-3 text-2xl" aria-hidden>
                {feature.icon}
              </div>
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {feature.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
