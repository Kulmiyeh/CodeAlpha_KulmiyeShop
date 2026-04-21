import { useEffect, useState } from "react";
import { storage } from "../utils/storage.js";

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = storage.get(key, undefined);
    return stored === undefined ? initialValue : stored;
  });

  useEffect(() => {
    storage.set(key, value);
  }, [key, value]);

  return [value, setValue];
}
