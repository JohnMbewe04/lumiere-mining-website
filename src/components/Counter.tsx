"use client";

import { useEffect, useRef, useState } from "react";

interface Props {
  /** The full display value, e.g. "50,000+", "2018", "7 days". */
  value: string;
}

// Splits a stat like "50,000+" into a leading number to animate and any
// surrounding text (prefix/suffix), then counts the number up when it scrolls
// into view. Non-numeric values (e.g. "7 days") animate the numeric portion.
export function Counter({ value }: Props) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(value);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const match = value.match(/[\d,]+/);
    if (!match) return; // nothing numeric to animate

    const numeric = parseInt(match[0].replace(/,/g, ""), 10);
    const prefix = value.slice(0, match.index);
    const suffix = value.slice((match.index ?? 0) + match[0].length);
    const hasThousands = match[0].includes(",");

    const format = (n: number) => {
      const s = hasThousands ? n.toLocaleString("en-US") : String(n);
      return `${prefix}${s}${suffix}`;
    };

    // Start from 0 so the count-up is visible.
    setDisplay(format(0));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !started.current) {
            started.current = true;
            const duration = 1400;
            const start = performance.now();
            const tick = (now: number) => {
              const p = Math.min((now - start) / duration, 1);
              // easeOutCubic
              const eased = 1 - Math.pow(1 - p, 3);
              setDisplay(format(Math.round(numeric * eased)));
              if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display}</span>;
}
