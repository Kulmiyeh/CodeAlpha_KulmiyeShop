import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { classNames } from "../utils/format.js";

const ToastContext = createContext(null);

const ICONS = {
  success: "✓",
  error: "!",
  info: "i",
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, { type = "info", duration = 3000 } = {}) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      notify,
      success: (msg, opts) => notify(msg, { ...opts, type: "success" }),
      error: (msg, opts) => notify(msg, { ...opts, type: "error" }),
      info: (msg, opts) => notify(msg, { ...opts, type: "info" }),
      dismiss,
    }),
    [notify, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={classNames(
              "pointer-events-auto flex min-w-[260px] max-w-sm items-center gap-3 rounded-xl px-4 py-3 text-sm shadow-card ring-1 backdrop-blur",
              toast.type === "success" &&
                "bg-emerald-50/95 text-emerald-900 ring-emerald-200 dark:bg-emerald-900/60 dark:text-emerald-100 dark:ring-emerald-700",
              toast.type === "error" &&
                "bg-rose-50/95 text-rose-900 ring-rose-200 dark:bg-rose-900/60 dark:text-rose-100 dark:ring-rose-700",
              toast.type === "info" &&
                "bg-white/95 text-slate-800 ring-slate-200 dark:bg-slate-800/90 dark:text-slate-100 dark:ring-slate-700"
            )}
          >
            <span
              className={classNames(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                toast.type === "success" && "bg-emerald-600 text-white",
                toast.type === "error" && "bg-rose-600 text-white",
                toast.type === "info" && "bg-brand-600 text-white"
              )}
            >
              {ICONS[toast.type]}
            </span>
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-slate-500 transition hover:text-slate-800 dark:hover:text-white"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider>");
  return ctx;
}
