import { classNames } from "../utils/format.js";

const VARIANTS = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

const SIZES = {
  sm: "px-3 py-2 text-xs",
  md: "",
  lg: "px-5 py-3 text-base",
};

export default function Button({
  as,
  variant = "primary",
  size = "md",
  className = "",
  fullWidth = false,
  loading = false,
  disabled = false,
  children,
  ...props
}) {
  const Component = as || "button";
  return (
    <Component
      className={classNames(
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size],
        fullWidth && "w-full",
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
          aria-hidden
        />
      )}
      {children}
    </Component>
  );
}
