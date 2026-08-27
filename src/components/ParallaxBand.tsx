"use client";

import { useRef, ReactNode } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";

interface Props {
  image: string;
  children: ReactNode;
  /** Overlay darkness 0-100 (higher = darker for legible text). */
  overlay?: number;
  minHeight?: string;
}

// Full-bleed image band with a parallax drift on the background, driven by
// Motion's useScroll motion value (no scroll listeners, no per-frame re-renders).
// Reduced-motion collapses the drift to zero.
export function ParallaxBand({
  image,
  children,
  overlay = 70,
  minHeight = "460px",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ["0%", "0%"] : ["-12%", "12%"]
  );

  return (
    <section
      ref={ref}
      className="relative flex items-center overflow-hidden"
      style={{ minHeight }}
    >
      <motion.div
        style={{ y, backgroundImage: `url(${image})` }}
        className="absolute inset-x-0 -top-[15%] -bottom-[15%] bg-cover bg-center will-change-transform"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-charcoal-dark"
        style={{ opacity: overlay / 100 }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto w-full max-w-content px-5 py-16 sm:px-6">
        {children}
      </div>
    </section>
  );
}
