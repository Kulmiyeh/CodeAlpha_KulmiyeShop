import { classNames } from "../utils/format.js";

export default function Loader({ label = "Loading…", className = "" }) {
  return (
    <div
      className={classNames(
        "flex flex-col items-center justify-center gap-3 py-12 text-sm text-slate-500 dark:text-slate-400",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-600 dark:border-slate-700 dark:border-t-brand-400" />
      {label && <span>{label}</span>}
    </div>
  );
}
