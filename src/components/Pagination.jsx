import { classNames } from "../utils/format.js";

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const go = (p) => {
    if (p < 1 || p > totalPages || p === page) return;
    onPageChange?.(p);
  };

  const pages = [];
  const windowSize = 1;
  const push = (value) => {
    if (pages[pages.length - 1] !== value) pages.push(value);
  };

  push(1);
  for (let i = page - windowSize; i <= page + windowSize; i += 1) {
    if (i > 1 && i < totalPages) push(i);
  }
  if (totalPages > 1) push(totalPages);

  const withGaps = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) withGaps.push("…");
    withGaps.push(p);
  });

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-center gap-1"
    >
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page === 1}
        className="btn-ghost px-3 py-2 text-sm disabled:opacity-40"
      >
        ← Prev
      </button>
      {withGaps.map((p, i) =>
        p === "…" ? (
          <span
            key={`gap-${i}`}
            className="px-2 text-sm text-slate-400"
            aria-hidden
          >
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => go(p)}
            className={classNames(
              "h-9 min-w-[36px] rounded-lg px-3 text-sm font-medium transition",
              p === page
                ? "bg-brand-600 text-white shadow-soft"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            )}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page === totalPages}
        className="btn-ghost px-3 py-2 text-sm disabled:opacity-40"
      >
        Next →
      </button>
    </nav>
  );
}
