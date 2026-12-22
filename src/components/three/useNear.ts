"use client";

import { useEffect, useState, type RefObject } from "react";

/** True once the element is close to the screen, so heavy 3D loads late. */
export function useNear(ref: RefObject<Element | null>, margin = "700px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: margin,
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, near, margin]);
  return near;
}
