import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

const readStored = <T,>(key: string, parse: (raw: unknown) => T | null): T | null => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : parse(JSON.parse(raw));
  } catch {
    return null;
  }
};

/** Must only run in the browser: the caller renders behind `use(browser())`. */
export const useStoredState = <T,>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T | null,
): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => readStored(key, parse) ?? fallback);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or disabled: keep working in memory.
    }
  }, [key, value]);

  return [value, setValue];
};
