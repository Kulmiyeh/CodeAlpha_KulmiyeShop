import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../utils/api.js";
import Loader from "../components/Loader.jsx";
import RatingStars from "../components/RatingStars.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatPrice, classNames } from "../utils/format.js";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const toast = useToast();

  useEffect(() => {
    let cancelled = false;
    /* eslint-disable react-hooks/set-state-in-effect */
    setLoading(true);
    setError(null);
    setQuantity(1);
    setActiveImage(0);
    /* eslint-enable react-hooks/set-state-in-effect */
    api
      .getProduct(id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Product not found.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-page py-10">
        <Loader label="Loading product…" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="text-2xl font-semibold">Product not found</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          {error || "The product you're looking for is unavailable."}
        </p>
        <Link to="/products" className="btn-primary mt-6 inline-flex">
          Back to products
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [product.thumbnail];
  const discounted =
    product.discountPercentage && product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : null;
  const inWishlist = has(product.id);

  return (
    <div className="container-page py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-brand-600">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-brand-600">
          Products
        </Link>
        <span>/</span>
        <span className="truncate text-slate-700 dark:text-slate-200">
          {product.title}
        </span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="card aspect-square overflow-hidden">
            <img
              src={images[activeImage]}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-2">
              {images.slice(0, 5).map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={classNames(
                    "aspect-square overflow-hidden rounded-xl bg-slate-100 ring-2 transition dark:bg-slate-800",
                    activeImage === i
                      ? "ring-brand-600"
                      : "ring-transparent hover:ring-slate-300"
                  )}
                >
                  <img
                    src={img}
                    alt={`${product.title} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {product.brand || product.category}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            {product.title}
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <RatingStars value={product.rating} size="lg" />
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {product.stock} in stock
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            {discounted ? (
              <>
                <span className="text-3xl font-extrabold">
                  {formatPrice(discounted)}
                </span>
                <span className="text-base text-slate-400 line-through">
                  {formatPrice(product.price)}
                </span>
                <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              </>
            ) : (
              <span className="text-3xl font-extrabold">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {product.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-2 text-lg text-slate-600 hover:text-brand-600 dark:text-slate-300"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="min-w-[2rem] text-center text-sm font-medium">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 99, q + 1))
                }
                className="px-4 py-2 text-lg text-slate-600 hover:text-brand-600 dark:text-slate-300"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                addItem(product, quantity);
                toast.success(
                  `Added ${quantity} × "${product.title}" to cart`
                );
              }}
              className="btn-primary"
            >
              Add to cart
            </button>

            <button
              type="button"
              onClick={() => {
                const added = toggle(product);
                toast.info(
                  added ? "Added to wishlist" : "Removed from wishlist",
                  { duration: 1500 }
                );
              }}
              className={classNames(
                "btn-secondary",
                inWishlist &&
                  "border-rose-200 text-rose-600 dark:border-rose-700 dark:text-rose-300"
              )}
            >
              {inWishlist ? "♥ In wishlist" : "♡ Add to wishlist"}
            </button>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-4 rounded-2xl border border-slate-100 bg-white p-5 text-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-3">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Brand</dt>
              <dd className="mt-0.5 font-medium">{product.brand || "—"}</dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Category</dt>
              <dd className="mt-0.5 font-medium capitalize">
                {product.category}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Stock</dt>
              <dd className="mt-0.5 font-medium">{product.stock}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
