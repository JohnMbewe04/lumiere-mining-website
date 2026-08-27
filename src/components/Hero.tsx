"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { site } from "@/lib/content";

// Video / Media Hero: a real aerial drone shot of a working open-pit mine plays
// muted behind the value proposition. Honours reduced-motion by pausing the
// video and showing the poster frame instead. Uses min-h-[100dvh] for stable
// mobile viewport height (iOS Safari address-bar safe).
export function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduce) {
      v.pause();
    } else {
      // Some browsers need an explicit play() call after hydration.
      v.play().catch(() => {});
    }
  }, [reduce]);

  return (
    <section className="relative flex min-h-[100dvh] items-center overflow-hidden bg-charcoal-dark text-white">
      {/* Background video with poster fallback */}
      <div className="absolute inset-0" aria-hidden="true">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          poster="/images/hero-poster.jpg"
          autoPlay={!reduce}
          muted
          loop
          playsInline
          preload="metadata"
        >
          <source src="/videos/hero-mine.mp4" type="video/mp4" />
        </video>
        {/* Gradient scrims for legibility on any screen size */}
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-dark via-charcoal-dark/85 to-charcoal-dark/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-dark via-transparent to-charcoal-dark/40" />
        <div className="absolute -right-40 top-0 hidden h-full w-[42%] -skew-x-12 bg-petrol/25 mix-blend-screen lg:block" />
      </div>

      <div className="relative mx-auto w-full max-w-content px-5 pb-16 pt-28 sm:px-6 lg:pt-24">
        <p className="animate-fade-up font-display text-xs font-semibold uppercase tracking-[0.28em] text-gold sm:text-sm">
          {site.subBrand}
        </p>
        <h1
          className="animate-fade-up mt-4 max-w-3xl font-display text-[2.75rem] font-extrabold uppercase leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
          style={{ animationDelay: "0.08s" }}
        >
          Your Trusted Partner in the{" "}
          <span className="text-gold">Mining Industry</span>
        </h1>
        <p
          className="animate-fade-up mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          style={{ animationDelay: "0.16s" }}
        >
          {site.heroTagline}
        </p>

        <div
          className="animate-fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4"
          style={{ animationDelay: "0.24s" }}
        >
          <Link
            href="/products"
            className="group inline-flex items-center justify-center gap-3 rounded-full bg-gold py-3 pl-6 pr-3 font-bold uppercase tracking-wide text-charcoal-dark transition-transform duration-300 ease-premium hover:scale-[1.02]"
          >
            Explore Products
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-charcoal-dark/10 transition-transform duration-300 ease-premium group-hover:translate-x-0.5">
              <ArrowUpRight size={18} weight="bold" />
            </span>
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3 font-bold uppercase tracking-wide text-white backdrop-blur-sm transition-colors duration-300 hover:border-gold hover:text-gold"
          >
            Request a Quote
          </Link>
        </div>
      </div>
    </section>
  );
}
