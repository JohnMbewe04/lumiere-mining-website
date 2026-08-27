import { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

interface Props {
  eyebrow?: string;
  title: string;
  image: string;
  imageAlt: string;
  /** Which side the image sits on (desktop). */
  imageSide?: "left" | "right";
  children: ReactNode;
}

// Alternating image + text band. The image reveals from one side and the copy
// from the other as the band scrolls into view - the core "living" section
// pattern that replaces the previous walls of text.
export function FeatureBand({
  eyebrow,
  title,
  image,
  imageAlt,
  imageSide = "right",
  children,
}: Props) {
  const imageFirst = imageSide === "left";
  return (
    <section className="overflow-hidden py-20">
      <div className="container-lm grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal
          direction={imageFirst ? "left" : "right"}
          className={imageFirst ? "lg:order-1" : "lg:order-2"}
        >
          {/* Double-bezel: image sits inset in a machined tray for a premium,
              physical feel (outer shell + inner core with concentric radii). */}
          <div className="rounded-[1.75rem] bg-slate-100 p-2 shadow-card ring-1 ring-black/5">
            <div className="group relative overflow-hidden rounded-[1.25rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={imageAlt}
                loading="lazy"
                className="h-[300px] w-full object-cover transition-transform duration-[1200ms] ease-premium group-hover:scale-105 sm:h-[420px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-dark/50 to-transparent" />
              <span className="absolute bottom-4 left-4 h-1 w-16 rounded bg-gold" />
            </div>
          </div>
        </Reveal>

        <Reveal
          direction={imageFirst ? "right" : "left"}
          className={imageFirst ? "lg:order-2" : "lg:order-1"}
        >
          <SectionHeading eyebrow={eyebrow} title={title} />
          <div className="prose-lm mt-6 space-y-4">{children}</div>
        </Reveal>
      </div>
    </section>
  );
}
