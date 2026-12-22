"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { site } from "@/lib/content";

// A short film (haul road, welding, loading, concrete, site worker) plays muted
// behind the headline. It has a pause button, and under reduced motion it stays
// on the still frame. Uses min-h-[100dvh] for stable
// mobile viewport height (iOS Safari address-bar safe).
export function Hero() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const v = videoRef.current;
      if (query.matches) v?.pause();
      else v?.play().catch(() => {});
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <section className="relative flex min-h-[calc(100dvh-68px)] items-end md:items-center overflow-hidden bg-charcoal-dark text-white">
      {/* Background video with poster fallback */}
      <div className="absolute inset-0" aria-hidden="true">
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          poster="/images/hero-film-poster.jpg"
          width={1600}
          height={900}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          muted
          loop
          playsInline
          preload="metadata"
        >
          <source src="/videos/hero-film-small.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/videos/hero-film.mp4" type="video/mp4" />
        </video>
        {/* Gradient scrims for legibility on any screen size */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-dark/95 via-charcoal-dark/70 to-charcoal-dark/10 md:bg-gradient-to-r md:from-charcoal-dark/90 md:via-charcoal-dark/55 md:via-45% md:to-transparent md:to-80%" />
      </div>

      <div className="relative mx-auto w-full max-w-content px-5 pb-32 pt-28 sm:px-6 md:pb-24 lg:pt-16">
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

      <button
        type="button"
        aria-label={playing ? "Pause background video" : "Play background video"}
        onClick={() => {
          const v = videoRef.current;
          if (v) playing ? v.pause() : v.play().catch(() => {});
        }}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-charcoal-dark/60 text-white transition-colors hover:bg-gold hover:text-charcoal-dark md:bottom-6 md:right-6 md:top-auto"
      >
        {playing ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
      </button>
    </section>
  );
}
