import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[calc(100vh-240px)] items-center justify-center py-10 text-center">
      <div className="max-w-md">
        <p className="text-7xl font-extrabold text-brand-600 dark:text-brand-400">
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">
            Back to home
          </Link>
          <Link to="/products" className="btn-secondary">
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
