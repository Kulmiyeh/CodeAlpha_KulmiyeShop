import { useEffect, useState } from "react";

export default function SearchBar({
  value = "",
  onChange,
  placeholder = "Search products…",
  debounce = 300,
}) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    if (local === value) return undefined;
    const t = setTimeout(() => onChange?.(local), debounce);
    return () => clearTimeout(t);
  }, [local, value, onChange, debounce]);

  return (
    <div className="relative w-full">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        aria-hidden
      >
        <circle cx="11" cy="11" r="8" />
        <path strokeLinecap="round" d="m21 21-4.3-4.3" />
      </svg>
      <input
        type="search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className="input pl-10"
        aria-label="Search"
      />
    </div>
  );
}
