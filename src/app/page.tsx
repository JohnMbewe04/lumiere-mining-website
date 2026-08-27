import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { Marquee } from "@/components/Marquee";
import { CTA } from "@/components/CTA";
import { FeatureBand } from "@/components/FeatureBand";
import { ParallaxBand } from "@/components/ParallaxBand";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { CategoryIcon } from "@/components/CategoryIcon";
import { products, about } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Stats />

      <div className="pt-20">
        <Marquee />
      </div>

      {/* Intro - who we are, with imagery */}
      <FeatureBand
        title="A Partner Built for the Mine"
        image="/images/about-mine.jpg"
        imageAlt="Excavator loading a haul truck at a mine site"
        imageSide="right"
      >
        <p>
          Incorporated in Zambia in 2018, Lumiere Mining Limited is a proudly
          female-owned supplier and service partner to the mining, engineering
          and construction sectors. We source over{" "}
          <strong className="text-charcoal">50,000 stock products</strong> and
          deliver on-demand core and non-core goods from global resources.
        </p>
        <p>
          From the pit to the plant, our experienced professional team and deep
          network of suppliers keep production moving - because we know
          production never stops.
        </p>
        <Link
          href="/about"
          className="inline-flex items-center gap-2 font-bold uppercase tracking-wide text-petrol hover:text-petrol-dark"
        >
          More about us <span aria-hidden="true">→</span>
        </Link>
      </FeatureBand>

      {/* Core focus areas - image cards */}
      <section className="bg-slate-50 py-20">
        <div className="container-lm">
          <Reveal>
            <SectionHeading title="Core Focus Areas" />
            <p className="mt-4 max-w-2xl text-charcoal/70">
              Eight specialised divisions supplying and servicing the mining,
              engineering and construction sectors across Zambia.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.categories.map((c, i) => (
              <Reveal key={c.id} delay={(i % 4) * 80}>
                <Link
                  href={`/products#${c.id}`}
                  className="group relative flex h-56 flex-col justify-end overflow-hidden rounded-2xl shadow-card"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-dark/90 via-charcoal-dark/40 to-transparent transition-colors group-hover:from-petrol-dark/90" />
                  <div className="relative p-5 text-white">
                    <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-gold backdrop-blur-sm">
                      <CategoryIcon name={c.icon} />
                    </span>
                    <h3 className="font-display text-base font-bold uppercase leading-tight">
                      {c.name}
                    </h3>
                    <p className="mt-1 text-xs text-white/70">{c.tagline}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-block rounded bg-petrol px-6 py-3 font-bold uppercase tracking-wide text-white transition-colors hover:bg-petrol-dark"
            >
              View all products &amp; services
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Parallax quality statement */}
      <ParallaxBand image="/images/div-fabrication.jpg" overlay={72}>
        <div className="max-w-3xl text-white">
          <p className="font-display text-sm font-semibold uppercase tracking-[0.24em] text-gold">
            Quality Policy
          </p>
          <blockquote className="mt-4 font-display text-2xl font-bold leading-snug sm:text-3xl">
            “We endeavour at all times to uphold our reputation as a quality
            supplier within the mining and industrial field - aligned to the
            requirements of ISO 9000.”
          </blockquote>
        </div>
      </ParallaxBand>

      {/* Why choose us */}
      <section className="py-20">
        <div className="container-lm">
          <Reveal>
            <SectionHeading title="Why Choose Us" />
            <p className="mt-6 max-w-3xl leading-relaxed text-charcoal/75">
              {about.whyChooseUs.lead}
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((v, i) => (
              <Reveal key={v.title} delay={(i % 4) * 80}>
                <div className="h-full rounded-2xl border-t-4 border-gold bg-slate-50 p-6 transition-shadow hover:shadow-card">
                  <h3 className="font-display text-base font-bold uppercase text-charcoal">
                    {v.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                    {v.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}
