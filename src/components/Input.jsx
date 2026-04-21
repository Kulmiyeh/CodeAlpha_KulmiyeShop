import { forwardRef, useId } from "react";
import { classNames } from "../utils/format.js";

const Input = forwardRef(function Input(
  { label, error, hint, className = "", id, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className={classNames("w-full", className)}>
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={classNames(
          "input",
          error &&
            "border-rose-400 focus:border-rose-500 focus:ring-rose-100 dark:border-rose-700"
        )}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
