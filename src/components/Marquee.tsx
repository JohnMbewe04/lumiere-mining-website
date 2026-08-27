// Auto-scrolling capability strip - a continuously moving band of keywords that
// adds motion and reinforces breadth of offering. Pure CSS animation (see
// globals.css → .marquee), pauses on hover, and respects reduced-motion.
const CAPABILITIES = [
  "Construction & Renovation",
  "Electrical Services",
  "Machining & Fabrication",
  "Protective Clothing",
  "Abrasive Pumping",
  "Lifting Gear",
  "Mechanical Tools",
  "Office Equipment",
  "Industrial Hardware",
  "Supplies & Trading",
  "Instrumentation",
  "Fabrication Services",
];

export function Marquee() {
  // Rendered twice back-to-back so the loop is seamless.
  const strip = [...CAPABILITIES, ...CAPABILITIES];
  return (
    <div className="marquee-wrap overflow-hidden border-y border-white/10 bg-charcoal py-4 text-white">
      <div className="marquee flex w-max gap-10 whitespace-nowrap">
        {strip.map((cap, i) => (
          <span key={i} className="flex items-center gap-10 text-sm font-semibold uppercase tracking-[0.15em] text-white/70">
            {cap}
            <span className="text-gold" aria-hidden="true">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}
