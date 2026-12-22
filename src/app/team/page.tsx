import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { TeamCard } from "@/components/TeamCard";
import { Reveal } from "@/components/Reveal";
import { CTA } from "@/components/CTA";
import { team } from "@/lib/content";

export const metadata: Metadata = {
  title: "Leadership",
  description:
    "Meet the key personnel behind Lumiere Mining Limited - experienced professionals across chemistry, engineering, sales and operations.",
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Lumiere Mining"
        title="Key Personnel"
        intro="Our experienced professional team brings decades of combined expertise across chemistry, mechanical engineering, analytical processes, sales and operations."
        image="/images/divisions/machining-fabrication.jpg"
      />

      <section className="py-20">
        <div className="container-lm grid items-start gap-6 lg:grid-cols-2">
          {team.map((member, i) => (
            <Reveal key={member.name} delay={(i % 2) * 100}>
              <TeamCard member={member} />
            </Reveal>
          ))}
        </div>
      </section>

      <CTA />
    </>
  );
}
