import { Link } from "react-router-dom";

const columns = [
  {
    title: "Shop",
    links: [
      { to: "/products", label: "All products" },
      { to: "/products?category=smartphones", label: "Smartphones" },
      { to: "/products?category=laptops", label: "Laptops" },
      { to: "/products?category=fragrances", label: "Fragrances" },
    ],
  },
  {
    title: "Account",
    links: [
      { to: "/login", label: "Log in" },
      { to: "/register", label: "Register" },
      { to: "/profile", label: "My profile" },
      { to: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/", label: "About" },
      { to: "/", label: "Careers" },
      { to: "/", label: "Press" },
      { to: "/", label: "Sustainability" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <Link
              to="/"
              className="flex items-center gap-2 text-lg font-extrabold tracking-tight"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
                k
              </span>
              <span>
                kulmiye
                <span className="text-brand-600 dark:text-brand-400">Shop</span>
              </span>
            </Link>
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              A modern, minimal e-commerce experience built with React, Vite
              and Tailwind CSS.
            </p>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {col.title}
              </h4>
              <ul className="space-y-2 text-sm">
                {col.links.map((link, i) => (
                  <li key={`${col.title}-${i}`}>
                    <Link
                      to={link.to}
                      className="text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} kulmiyeShop. All rights reserved.</p>
          <p>Crafted for demo purposes — not a real store.</p>
        </div>
      </div>
    </footer>
  );
}
