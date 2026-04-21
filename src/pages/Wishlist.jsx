import { Link } from "react-router-dom";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import RatingStars from "../components/RatingStars.jsx";
import { formatPrice } from "../utils/format.js";

export default function Wishlist() {
  const { items, remove, clear } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <div className="mx-auto max-w-md">
          <div className="mb-4 text-5xl" aria-hidden>
            💖
          </div>
          <h1 className="text-2xl font-bold">Your wishlist is empty</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Save products you love and they'll appear here.
          </p>
          <Link to="/products" className="btn-primary mt-6 inline-flex">
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {items.length} saved item{items.length === 1 ? "" : "s"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clear();
            toast.info("Wishlist cleared");
          }}
          className="btn-ghost text-sm text-rose-600"
        >
          Clear wishlist
        </button>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="card flex gap-4 p-4">
            <Link
              to={`/products/${item.id}`}
              className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"
            >
              <img
                src={item.thumbnail}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </Link>
            <div className="flex flex-1 flex-col">
              <Link
                to={`/products/${item.id}`}
                className="line-clamp-2 text-sm font-semibold hover:text-brand-600"
              >
                {item.title}
              </Link>
              <RatingStars value={item.rating} />
              <p className="mt-auto text-base font-bold">
                {formatPrice(item.price)}
              </p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addItem(item, 1);
                    toast.success(`Added "${item.title}" to cart`);
                  }}
                  className="btn-primary flex-1 text-xs"
                >
                  Add to cart
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.id)}
                  className="btn-ghost text-xs text-rose-600"
                  aria-label={`Remove ${item.title}`}
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
