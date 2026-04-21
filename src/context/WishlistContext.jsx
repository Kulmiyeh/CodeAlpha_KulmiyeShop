import { createContext, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useLocalStorage("shopwave:wishlist", []);

  const value = useMemo(() => {
    const has = (id) => items.some((item) => item.id === id);

    const add = (product) => {
      setItems((prev) => {
        if (prev.some((item) => item.id === product.id)) return prev;
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            rating: product.rating,
          },
        ];
      });
    };

    const remove = (id) =>
      setItems((prev) => prev.filter((item) => item.id !== id));

    const toggle = (product) => {
      if (has(product.id)) {
        remove(product.id);
        return false;
      }
      add(product);
      return true;
    };

    const clear = () => setItems([]);

    return { items, count: items.length, has, add, remove, toggle, clear };
  }, [items, setItems]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx)
    throw new Error("useWishlist must be used within <WishlistProvider>");
  return ctx;
}
