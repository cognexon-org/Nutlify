"use client";

import { useEffect, useState } from "react";

/**
 * True when the visitor has asked their device for less motion.
 * Starts false so the server and the first browser render match, then reads the real setting.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}
