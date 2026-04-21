import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import CartItem from "../components/CartItem.jsx";
import { formatPrice } from "../utils/format.js";

export default function Cart() {
  const { items, subtotal, shipping, tax, total, clear } = useCart();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.info("Please log in to continue to checkout.");
      navigate("/login", { state: { from: { pathname: "/checkout" } } });
      return;
    }
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <div className="mx-auto max-w-md">
          <div className="mb-4 text-5xl" aria-hidden>
            🛒
          </div>
          <h1 className="text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Looks like you haven't added anything yet. Let's fix that.
          </p>
          <Link to="/products" className="btn-primary mt-6 inline-flex">
            Start shopping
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
            Shopping cart
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {items.length} item{items.length === 1 ? "" : "s"} in your cart
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            clear();
            toast.info("Cart cleared");
          }}
          className="btn-ghost text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30"
        >
          Clear cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        <aside className="card h-max space-y-4 p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Subtotal</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Shipping</dt>
              <dd className="font-medium">
                {shipping === 0 ? "Free" : formatPrice(shipping)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500 dark:text-slate-400">Tax</dt>
              <dd className="font-medium">{formatPrice(tax)}</dd>
            </div>
          </dl>
          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-base font-semibold dark:border-slate-800">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            className="btn-primary w-full"
          >
            Proceed to checkout
          </button>
          <Link to="/products" className="btn-ghost w-full text-sm">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
