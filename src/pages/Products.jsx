import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../utils/api.js";
import ProductGrid from "../components/ProductGrid.jsx";
import SearchBar from "../components/SearchBar.jsx";
import CategoryFilter from "../components/CategoryFilter.jsx";
import Pagination from "../components/Pagination.jsx";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to high" },
  { value: "price-desc", label: "Price: High to low" },
  { value: "rating-desc", label: "Top rated" },
  { value: "title-asc", label: "Name A–Z" },
];

const sortProducts = (products, sort) => {
  const sorted = [...products];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "rating-desc":
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case "title-asc":
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    default:
      return sorted;
  }
};

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const sort = searchParams.get("sort") || "featured";

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getCategories()
      .then((data) => {
        if (cancelled) return;
        const list = Array.isArray(data)
          ? data.map((c) => (typeof c === "string" ? c : c.slug || c.name))
          : [];
        setCategories(list.filter(Boolean).slice(0, 20));
      })
      .catch(() => {
        if (cancelled) return;
        setCategories([
          "smartphones",
          "laptops",
          "fragrances",
          "skincare",
          "groceries",
          "home-decoration",
          "furniture",
          "tops",
          "womens-dresses",
          "womens-shoes",
        ]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    /* eslint-disable react-hooks/set-state-in-effect */
    setLoading(true);
    setError(null);
    /* eslint-enable react-hooks/set-state-in-effect */
    const skip = (page - 1) * PAGE_SIZE;
    api
      .getProducts({ limit: PAGE_SIZE, skip, search, category })
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Failed to load products.");
        setProducts([]);
        setTotal(0);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, search, category]);

  const sortedProducts = useMemo(
    () => sortProducts(products, sort),
    [products, sort]
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const updateParams = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    if (!("page" in patch)) next.delete("page");
    setSearchParams(next, { replace: false });
  };

  return (
    <div className="container-page py-10">
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            All products
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {loading
              ? "Loading products…"
              : `${total.toLocaleString()} result${total === 1 ? "" : "s"}`}
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex-1">
            <SearchBar
              value={search}
              onChange={(value) => updateParams({ search: value })}
              placeholder="Search products by name, brand, description…"
            />
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <label
              htmlFor="sort"
              className="text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Sort
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="input w-auto py-2"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <CategoryFilter
            categories={categories}
            value={category}
            onChange={(value) => updateParams({ category: value })}
          />
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-900/40 dark:text-rose-100">
          {error}
        </div>
      )}

      <ProductGrid
        products={sortedProducts}
        loading={loading}
        skeletonCount={PAGE_SIZE}
        emptyMessage="No products match your filters. Try a different search or category."
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(next) => {
          const params = new URLSearchParams(searchParams);
          params.set("page", String(next));
          setSearchParams(params);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
