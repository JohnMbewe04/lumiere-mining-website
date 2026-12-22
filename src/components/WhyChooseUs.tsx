import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";
import { about } from "@/lib/content";

// The four values from content/about.json, in order, each on a photo. The
// first is tall, the last wide, so four tiles fill the grid.
const TILES = [
  { image: "/images/worker-portrait.jpg", span: "sm:row-span-2", focus: "object-[62%_30%]" },
  { image: "/images/divisions/ppe.jpg", span: "", focus: "" },
  { image: "/images/divisions/machining-fabrication.jpg", span: "", focus: "" },
  { image: "/images/haul-road.jpg", span: "sm:col-span-2", focus: "object-[50%_45%]" },
];

export function WhyChooseUs() {
  return (
    <section className="py-20">
      <div className="container-lm">
        <Reveal>
          <SectionHeading title="Why Choose Us" />
        </Reveal>
        <ul className="mt-10 grid auto-rows-[17rem] gap-4 sm:grid-cols-2 lg:grid-cols-[1.25fr_1fr_1fr] lg:auto-rows-[18rem]">
          {about.values.map((v, i) => {
            const t = TILES[i % TILES.length];
            return (
              <li key={v.title} className={`relative flex flex-col justify-end overflow-hidden rounded-2xl bg-charcoal text-white ${t.span}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.image} alt="" loading="lazy" className={`absolute inset-0 h-full w-full object-cover ${t.focus}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-dark/95 via-charcoal-dark/60 via-45% to-transparent to-85%" />
                <div className="relative p-5 sm:p-6">
                  <h3 className={`font-display font-bold leading-tight ${i === 0 ? "text-3xl" : "text-2xl"}`}>{v.title}</h3>
                  <p className="mt-2 max-w-md leading-snug text-white/90">{v.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
