"use client";

import { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

type Direction = "up" | "left" | "right" | "none";

interface Props {
  children: ReactNode;
  /** Slide-in direction as the element enters the viewport. */
  direction?: Direction;
  /** Stagger delay in milliseconds. */
  delay?: number;
  className?: string;
}

// Scroll-reveal wrapper built on Motion's whileInView (IntersectionObserver
// under the hood, no scroll listeners). Reduced-motion renders content in place.
export function Reveal({
  children,
  direction = "up",
  delay = 0,
  className = "",
}: Props) {
  const reduce = useReducedMotion();

  const offset: Record<Direction, { x?: number; y?: number }> = {
    up: { y: 26 },
    left: { x: -26 },
    right: { x: 26 },
    none: {},
  };

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, ...offset[direction] }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.7,
        delay: delay / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
