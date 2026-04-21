import { classNames } from "../utils/format.js";

const formatLabel = (slug) =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

export default function CategoryFilter({ categories = [], value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onChange?.("")}
        className={classNames(
          "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
          !value
            ? "bg-brand-600 text-white shadow-soft"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange?.(cat)}
          className={classNames(
            "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
            value === cat
              ? "bg-brand-600 text-white shadow-soft"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          )}
        >
          {formatLabel(cat)}
        </button>
      ))}
    </div>
  );
}
