import { useEffect, useState } from "react";

/** True after the first client-side render. Guards SSR-sensitive UI. */
export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
