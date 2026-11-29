import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Keeps SSR output deterministic: renders `initial` on the server and the first
 * client paint, then swaps in a randomized value after hydration.
 */
export function useClientRandom<T>(
  gen: () => T,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    setValue(gen());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [value, setValue];
}
