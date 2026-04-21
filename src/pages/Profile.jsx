import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Input from "../components/Input.jsx";
import Loader from "../components/Loader.jsx";
import { ordersApi } from "../utils/orders.js";
import { formatDate, formatPrice } from "../utils/format.js";

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!user) return;
    setName(user.name);
    setEmail(user.email);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [user]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (!user) return undefined;
    let cancelled = false;
    setOrdersLoading(true);
    ordersApi
      .list()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });
    return () => {
      cancelled = true;
    };
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [user]);

  if (!user) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ name, email: email.trim().toLowerCase() });
      toast.success("Profile updated");
      setEditing(false);
    } catch (err) {
      toast.error(err.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            My account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
        <button type="button" onClick={logout} className="btn-secondary">
          Sign out
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[360px_1fr]">
        <section className="card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold">{user.name}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <Input
                label="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1"
                >
                  {saving ? "Saving…" : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setName(user.name);
                    setEmail(user.email);
                    setEditing(false);
                  }}
                  className="btn-ghost flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="btn-secondary mt-6 w-full"
            >
              Edit profile
            </button>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold">Order history</h2>
          {ordersLoading ? (
            <Loader label="Loading orders…" />
          ) : orders.length === 0 ? (
            <div className="card flex flex-col items-center gap-3 p-10 text-center">
              <div className="text-4xl" aria-hidden>
                📦
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                You haven't placed any orders yet.
              </p>
              <Link to="/products" className="btn-primary">
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {orders.map((order) => (
                <li key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {order.id}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="chip bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                        {order.status}
                      </span>
                      <span className="text-sm font-semibold">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.id}`}
                        className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50"
                      >
                        <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-white dark:bg-slate-900">
                          {item.thumbnail && (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="truncate text-xs font-medium">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Qty {item.quantity} · {formatPrice(item.price)}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
