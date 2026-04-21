import { classNames } from "../utils/format.js";

export default function RatingStars({ value = 0, size = "sm", showValue = true }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const sizeClasses = size === "lg" ? "h-5 w-5" : "h-4 w-4";

  return (
    <div className="inline-flex items-center gap-1">
      <div className="relative inline-flex">
        <div className="flex text-slate-300 dark:text-slate-700">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={`bg-${i}`} className={sizeClasses} />
          ))}
        </div>
        <div
          className="absolute inset-0 overflow-hidden text-amber-400"
          style={{ width: `${(rating / 5) * 100}%` }}
          aria-hidden
        >
          <div className="flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={`fg-${i}`} className={sizeClasses} />
            ))}
          </div>
        </div>
      </div>
      {showValue && (
        <span
          className={classNames(
            "font-medium text-slate-600 dark:text-slate-300",
            size === "lg" ? "text-sm" : "text-xs"
          )}
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

function Star({ className }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M10 15.27 16.18 19l-1.64-7.03L20 7.24l-7.19-.61L10 0 7.19 6.63 0 7.24l5.46 4.73L3.82 19z" />
    </svg>
  );
}
