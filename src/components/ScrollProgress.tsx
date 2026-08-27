"use client";

import { motion, useScroll, useSpring } from "motion/react";

// Thin gold progress bar pinned to the top that fills as the visitor scrolls.
// Driven by Motion's useScroll (a motion value, off the React render cycle) so
// it never re-renders the tree on scroll. A spring adds a premium, weighted feel.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gold"
      aria-hidden="true"
    />
  );
}
