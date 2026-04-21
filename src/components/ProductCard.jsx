import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatPrice, classNames } from "../utils/format.js";
import RatingStars from "./RatingStars.jsx";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  const discounted =
    product.discountPercentage && product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : null;

  const inWishlist = has(product.id);

  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {product.discountPercentage > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            const added = toggle(product);
            toast.info(
              added ? "Added to wishlist" : "Removed from wishlist",
              { duration: 1500 }
            );
          }}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          className={classNames(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-soft ring-1 ring-white transition hover:bg-white dark:bg-slate-900/80 dark:ring-slate-800",
            inWishlist && "text-rose-600"
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill={inWishlist ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            />
          </svg>
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="mb-1 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {product.brand || product.category}
        </p>
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 min-h-[2.75rem] text-sm font-semibold text-slate-900 transition hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400"
        >
          {product.title}
        </Link>
        <div className="mt-2">
          <RatingStars value={product.rating} />
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          {discounted ? (
            <>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {formatPrice(discounted)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.price)}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold text-slate-900 dark:text-white">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Link
            to={`/products/${product.id}`}
            className="btn-secondary text-xs"
          >
            Details
          </Link>
          <button
            type="button"
            onClick={() => {
              addItem(product, 1);
              toast.success(`Added "${product.title}" to cart`);
            }}
            className="btn-primary text-xs"
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}
