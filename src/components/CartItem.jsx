import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/format.js";

export default function CartItem({ item }) {
  const { increment, decrement, removeItem, updateQuantity } = useCart();

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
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

      <div className="flex flex-1 flex-col gap-1">
        <Link
          to={`/products/${item.id}`}
          className="line-clamp-2 font-semibold text-slate-900 hover:text-brand-600 dark:text-slate-100"
        >
          {item.title}
        </Link>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {formatPrice(item.price)} each
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => decrement(item.id)}
            className="px-3 py-1.5 text-lg text-slate-600 hover:text-brand-600 dark:text-slate-300"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <input
            type="number"
            min="1"
            value={item.quantity}
            onChange={(e) => {
              const value = Number(e.target.value) || 1;
              updateQuantity(item.id, value);
            }}
            className="w-10 border-0 bg-transparent text-center text-sm font-medium focus:outline-none"
            aria-label="Quantity"
          />
          <button
            type="button"
            onClick={() => increment(item.id)}
            className="px-3 py-1.5 text-lg text-slate-600 hover:text-brand-600 dark:text-slate-300"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>

        <div className="min-w-[72px] text-right font-semibold">
          {formatPrice(item.price * item.quantity)}
        </div>

        <button
          type="button"
          onClick={() => removeItem(item.id)}
          className="rounded-full p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-900/30"
          aria-label={`Remove ${item.title}`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6h14z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
