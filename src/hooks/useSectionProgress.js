"use client";

import { useEffect } from "react";
import { useMotionValue, useMotionValueEvent, useScroll } from "framer-motion";

/**
 * Scroll progress through a tall, pinned section: 0 when its top reaches the top of the
 * screen, 1 when its bottom reaches the bottom.
 *
 * The value is copied into a plain motion value on purpose. Framer Motion otherwise hands
 * scroll-linked opacity to the browser's native scroll timeline, which ignores the
 * section offsets and fades things at the wrong time.
 * When `still` is true (reduced motion), progress stays at `stillAt`.
 */
export function useSectionProgress(ref, { still = false, stillAt = 1 } = {}) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useMotionValue(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!still) progress.set(v);
  });

  useEffect(() => {
    progress.set(still ? stillAt : scrollYProgress.get());
  }, [still, stillAt, progress, scrollYProgress]);

  return progress;
}
