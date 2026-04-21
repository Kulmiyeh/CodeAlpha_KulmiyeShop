import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Input from "../components/Input.jsx";
import { formatPrice } from "../utils/format.js";

const initialShipping = {
  fullName: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
  phone: "",
};

const initialPayment = {
  cardNumber: "",
  cardName: "",
  expiry: "",
  cvc: "",
};

export default function Checkout() {
  const { items, subtotal, shipping, tax, total, clear } = useCart();
  const { user, addOrder } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [shippingInfo, setShippingInfo] = useState({
    ...initialShipping,
    fullName: user?.name || "",
  });
  const [paymentInfo, setPaymentInfo] = useState(initialPayment);
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Add products to your cart before checking out.
        </p>
        <button
          type="button"
          onClick={() => navigate("/products")}
          className="btn-primary mt-6 inline-flex"
        >
          Browse products
        </button>
      </div>
    );
  }

  const handleShipping = (field) => (e) =>
    setShippingInfo((prev) => ({ ...prev, [field]: e.target.value }));

  const handlePayment = (field) => (e) =>
    setPaymentInfo((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    const orderId = `ORD-${Date.now().toString().slice(-8)}`;
    const order = {
      id: orderId,
      items: items.map((item) => ({
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        thumbnail: item.thumbnail,
      })),
      subtotal,
      shipping,
      tax,
      total,
      shippingInfo,
      createdAt: new Date().toISOString(),
      status: "confirmed",
    };

    // Simulate network latency to give the UI a real feel.
    setTimeout(() => {
      addOrder(order);
      clear();
      toast.success("Order placed successfully!");
      navigate(`/order-success/${orderId}`, { replace: true });
    }, 600);
  };

  return (
    <div className="container-page py-10">
      <h1 className="mb-8 text-3xl font-bold tracking-tight sm:text-4xl">
        Checkout
      </h1>

      <form
        onSubmit={handleSubmit}
        className="grid gap-8 lg:grid-cols-[1fr_380px]"
      >
        <div className="space-y-8">
          <section className="card p-6">
            <h2 className="mb-4 text-lg font-semibold">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full name"
                required
                value={shippingInfo.fullName}
                onChange={handleShipping("fullName")}
                autoComplete="name"
              />
              <Input
                label="Phone"
                required
                value={shippingInfo.phone}
                onChange={handleShipping("phone")}
                autoComplete="tel"
              />
              <div className="sm:col-span-2">
                <Input
                  label="Street address"
                  required
                  value={shippingInfo.address}
                  onChange={handleShipping("address")}
                  autoComplete="street-address"
                />
              </div>
              <Input
                label="City"
                required
                value={shippingInfo.city}
                onChange={handleShipping("city")}
                autoComplete="address-level2"
              />
              <Input
                label="State"
                required
                value={shippingInfo.state}
                onChange={handleShipping("state")}
                autoComplete="address-level1"
              />
              <Input
                label="ZIP / Postal code"
                required
                value={shippingInfo.zip}
                onChange={handleShipping("zip")}
                autoComplete="postal-code"
              />
              <Input
                label="Country"
                required
                value={shippingInfo.country}
                onChange={handleShipping("country")}
                autoComplete="country-name"
              />
            </div>
          </section>

          <section className="card p-6">
            <h2 className="mb-1 text-lg font-semibold">Payment details</h2>
            <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
              This is a demo — no real payment is processed.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Input
                  label="Card number"
                  required
                  inputMode="numeric"
                  placeholder="4242 4242 4242 4242"
                  value={paymentInfo.cardNumber}
                  onChange={handlePayment("cardNumber")}
                  autoComplete="cc-number"
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Name on card"
                  required
                  value={paymentInfo.cardName}
                  onChange={handlePayment("cardName")}
                  autoComplete="cc-name"
                />
              </div>
              <Input
                label="Expiry (MM/YY)"
                required
                placeholder="12/28"
                value={paymentInfo.expiry}
                onChange={handlePayment("expiry")}
                autoComplete="cc-exp"
              />
              <Input
                label="CVC"
                required
                inputMode="numeric"
                placeholder="123"
                value={paymentInfo.cvc}
                onChange={handlePayment("cvc")}
                autoComplete="cc-csc"
              />
            </div>
          </section>
        </div>

        <aside className="card h-max space-y-4 p-6">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Qty {item.quantity} · {formatPrice(item.price)}
                  </p>
                </div>
                <p className="text-sm font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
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
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? "Placing order…" : `Place order · ${formatPrice(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
