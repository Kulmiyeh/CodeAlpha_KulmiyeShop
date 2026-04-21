import { createContext, useContext, useMemo } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage.js";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage("shopwave:cart", []);

  const value = useMemo(() => {
    const addItem = (product, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            stock: product.stock,
            quantity,
          },
        ];
      });
    };

    const removeItem = (id) =>
      setItems((prev) => prev.filter((item) => item.id !== id));

    const updateQuantity = (id, quantity) =>
      setItems((prev) =>
        prev
          .map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, quantity) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );

    const increment = (id) =>
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        )
      );

    const decrement = (id) =>
      setItems((prev) =>
        prev
          .map((item) =>
            item.id === id
              ? { ...item, quantity: Math.max(1, item.quantity - 1) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );

    const clear = () => setItems([]);

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping = items.length === 0 ? 0 : subtotal > 100 ? 0 : 7.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shipping + tax) * 100) / 100;

    return {
      items,
      itemCount,
      subtotal,
      shipping,
      tax,
      total,
      addItem,
      removeItem,
      updateQuantity,
      increment,
      decrement,
      clear,
    };
  }, [items, setItems]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
