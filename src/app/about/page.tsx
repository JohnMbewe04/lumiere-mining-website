import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { FeatureBand } from "@/components/FeatureBand";
import { ParallaxBand } from "@/components/ParallaxBand";
import { Reveal } from "@/components/Reveal";
import { CTA } from "@/components/CTA";
import { CaretDown, HardHat, Medal, Tag, TrendUp } from "@phosphor-icons/react/dist/ssr";
import { about } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us",
  description: about.intro,
};

// One icon per objective, in the order of content/about.json.
const OBJECTIVE_ICONS = [Tag, TrendUp, HardHat, Medal];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Lumiere Mining"
        title="About Us"
        intro={about.intro}
        image="/images/pit-loading.jpg"
      />

      {/* Female-owned highlight banner */}
      <section className="bg-gold">
        <div className="container-lm flex flex-col items-start gap-3 py-6 sm:flex-row sm:items-center sm:gap-6">
          <span className="rounded bg-charcoal-dark px-3 py-1 text-xs font-bold uppercase tracking-widest text-gold">
            Proudly female-owned
          </span>
          <p className="font-semibold text-charcoal-dark">
            Promoting women&apos;s participation in a predominantly
            male-dominated industry.
          </p>
        </div>
      </section>

      {/* Mission - image left */}
      <FeatureBand
        title="Mission"
        image="/images/worker-portrait.jpg"
        imageAlt="Site worker in a white hard hat, ear defenders and an orange vest"
        imageSide="left"
      >
        <p>{about.mission}</p>
      </FeatureBand>

      {/* Vision - image right */}
      <FeatureBand
        title="Vision"
        image="/images/quarry-loader.jpg"
        imageAlt="Wheel loader and tipper truck working on red earth"
        imageSide="right"
      >
        <p>{about.vision}</p>
      </FeatureBand>

      {/* Company objectives */}
      <section className="bg-slate-50 py-20">
        <div className="container-lm">
          <Reveal>
            <SectionHeading title="Company Objectives" />
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {about.objectives.map((obj, i) => {
              const Icon = OBJECTIVE_ICONS[i % OBJECTIVE_ICONS.length];
              return (
              <Reveal key={i} delay={(i % 2) * 90}>
                <div className="flex h-full gap-4 rounded-2xl border border-black/5 bg-white p-6 shadow-card">
                  <Icon size={36} weight="duotone" aria-hidden="true" className="shrink-0 text-petrol" />
                  <p className="text-lg leading-snug text-charcoal">{obj}</p>
                </div>
              </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why choose us - the promise up front, the detail on request */}
      <section className="py-20">
        <div className="container-lm grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/divisions/construction.jpg"
            alt="Crew guiding wet concrete from a mixer chute"
            loading="lazy"
            className="h-[300px] w-full rounded-2xl object-cover sm:h-[440px]"
          />
          <div>
            <SectionHeading title="Why Choose Us" />
            <p className="mt-6 text-lg leading-relaxed text-charcoal/85">{about.whyChooseUs.lead}</p>
            <div className="mt-6 border-b border-charcoal/15">
              {[
                ["How we work with customers", about.whyChooseUs.body],
                ["What we do on site", about.whyChooseUs.closing],
              ].map(([title, text]) => (
                <details key={title} className="group border-t border-charcoal/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-bold text-charcoal hover:text-petrol [&::-webkit-details-marker]:hidden">
                    {title}
                    <CaretDown size={18} weight="bold" aria-hidden="true" className="transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-5 leading-relaxed text-charcoal/85">{text}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quality policy - parallax */}
      <ParallaxBand image="/images/hero-sparks.jpg" overlay={78}>
        <Reveal>
          <SectionHeading
            eyebrow="Lumiere Mining"
            title="Quality Policy Statement"
            tone="light"
          />
          <p className="mt-6 max-w-4xl text-lg leading-relaxed text-white/85">
            {about.qualityPolicy}
          </p>
        </Reveal>
      </ParallaxBand>

      <CTA />
    </>
  );
}
