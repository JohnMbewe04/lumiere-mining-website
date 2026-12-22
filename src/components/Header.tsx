"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import { List, X, ArrowUpRight } from "@phosphor-icons/react";
import { Logo } from "./Logo";
import { site } from "@/lib/content";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Derive a "scrolled" boolean from Motion's scroll value (no scroll listener,
  // state flips only when crossing the threshold, not every frame).
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 12));

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ease-premium ${
        scrolled
          ? "border-white/10 bg-charcoal-dark/85 shadow-lg backdrop-blur-md"
          : "border-white/5 bg-charcoal-dark"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-content items-center justify-between px-5 text-white sm:px-6">
        <Link href="/" aria-label={`${site.name} home`} className="text-white">
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 whitespace-nowrap xl:flex">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-2 text-sm font-semibold uppercase tracking-wide transition-colors ${
                isActive(item.href)
                  ? "text-gold"
                  : "text-white/85 hover:text-gold"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            className="group ml-2 inline-flex items-center gap-2 rounded-full bg-gold py-2 pl-4 pr-2 text-sm font-bold uppercase tracking-wide text-charcoal-dark transition-transform duration-300 ease-premium hover:scale-[1.03]"
          >
            Request a Quote
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-charcoal-dark/10 transition-transform duration-300 ease-premium group-hover:translate-x-0.5">
              <ArrowUpRight size={14} weight="bold" />
            </span>
          </Link>
        </nav>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white xl:hidden"
        >
          {open ? <X size={24} weight="bold" /> : <List size={24} weight="bold" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {open && (
        <nav className="border-t border-white/10 bg-charcoal-dark/95 backdrop-blur-md xl:hidden">
          <div className="mx-auto flex max-w-content flex-col px-5 py-3 sm:px-6">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-3 text-sm font-semibold uppercase tracking-wide ${
                  isActive(item.href) ? "text-gold" : "text-white/85"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-bold uppercase tracking-wide text-charcoal-dark"
            >
              Request a Quote
              <ArrowUpRight size={16} weight="bold" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
