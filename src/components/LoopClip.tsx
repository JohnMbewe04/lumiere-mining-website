"use client";

import { useEffect, useRef } from "react";

// A short silent clip laid over a still photo. Nothing downloads until it is
// wanted: on hover or keyboard focus with a mouse, or when the tile sits in the
// middle of the screen on a phone. Never plays under reduced motion.
export function LoopClip({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    const tile = v?.closest("a, button");
    if (!v || !tile || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = () => v.play().catch(() => {});
    const stop = () => {
      v.pause();
      v.dataset.on = "false";
    };
    const shown = () => {
      if (!v.paused) v.dataset.on = "true";
    };
    v.addEventListener("playing", shown);

    if (matchMedia("(hover: hover)").matches) {
      const on = ["pointerenter", "focus"];
      const off = ["pointerleave", "blur"];
      on.forEach((e) => tile.addEventListener(e, play));
      off.forEach((e) => tile.addEventListener(e, stop));
      return () => {
        v.removeEventListener("playing", shown);
        on.forEach((e) => tile.removeEventListener(e, play));
        off.forEach((e) => tile.removeEventListener(e, stop));
      };
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : stop()), {
      rootMargin: "-43% 0px -43% 0px",
    });
    io.observe(tile);
    return () => {
      v.removeEventListener("playing", shown);
      io.disconnect();
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      width={854}
      height={480}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 data-[on=true]:opacity-100"
    />
  );
}
