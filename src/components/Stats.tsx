import { site } from "@/lib/content";
import { Counter } from "./Counter";
import { Reveal } from "./Reveal";

// Key-figures band with animated count-up on scroll. Sits directly under the
// hero to establish credibility, mirroring the "over 50,000 stock products"
// headline capability.
export function Stats() {
  return (
    <section className="relative z-10 -mt-16 border-b border-black/5">
      <div className="container-lm">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white shadow-card lg:grid-cols-4">
          {site.stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 90} className="bg-white">
              <div className="px-4 py-8 text-center">
                <div className="font-display text-3xl font-extrabold text-petrol sm:text-4xl">
                  <Counter value={stat.value} />
                </div>
                <div className="mt-1 text-sm font-medium uppercase tracking-wide text-charcoal/60">
                  {stat.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
