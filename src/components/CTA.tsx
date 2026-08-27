import Link from "next/link";
import { site } from "@/lib/content";

// Full-width call-to-action band with an industrial image backdrop, reused
// across pages.
export function CTA() {
  return (
    <section className="relative overflow-hidden text-white">
      <div className="absolute inset-0" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/fabrication-cut.jpg"
          alt=""
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-petrol/90" />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #fff 0 2px, transparent 2px 24px)",
          }}
        />
      </div>
      <div className="relative mx-auto flex max-w-content flex-col items-start gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase sm:text-3xl">
            Need a reliable mining supply partner?
          </h2>
          <p className="mt-2 max-w-xl text-white/85">{site.vendingNote}</p>
        </div>
        <Link
          href="/contact"
          className="shrink-0 rounded bg-gold px-7 py-3 font-bold uppercase tracking-wide text-charcoal-dark transition-transform hover:scale-[1.03]"
        >
          Get in Touch
        </Link>
      </div>
    </section>
  );
}
