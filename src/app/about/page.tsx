import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { FeatureBand } from "@/components/FeatureBand";
import { ParallaxBand } from "@/components/ParallaxBand";
import { Reveal } from "@/components/Reveal";
import { CTA } from "@/components/CTA";
import { about } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us",
  description: about.intro,
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Lumiere Mining"
        title="About Us"
        intro={about.intro}
        image="/images/about-mine.jpg"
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
        image="/images/teamwork.jpg"
        imageAlt="Hands representing teamwork and collaboration"
        imageSide="left"
      >
        <p>{about.mission}</p>
      </FeatureBand>

      {/* Vision - image right */}
      <FeatureBand
        title="Vision"
        image="/images/cement-truck.jpg"
        imageAlt="Concrete mixer truck pouring on site"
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
            {about.objectives.map((obj, i) => (
              <Reveal key={i} delay={(i % 2) * 90}>
                <div className="flex h-full gap-4 rounded-2xl border border-black/5 bg-white p-6 shadow-card">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol font-display font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="leading-relaxed text-charcoal/75">{obj}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us - full */}
      <section className="py-20">
        <div className="container-lm">
          <Reveal>
            <SectionHeading title="Why Choose Us" />
          </Reveal>
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {[about.whyChooseUs.lead, about.whyChooseUs.body, about.whyChooseUs.closing].map(
              (para, i) => (
                <Reveal key={i} delay={i * 100}>
                  <p className="leading-relaxed text-charcoal/75">{para}</p>
                </Reveal>
              )
            )}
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
