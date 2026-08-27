// Compact hero used at the top of interior pages. Accepts an optional
// background image for a consistent, premium, image-led feel across the site.
export function PageHero({
  eyebrow,
  title,
  intro,
  image,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-charcoal-dark text-white">
      <div className="absolute inset-0" aria-hidden="true">
        {image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image}
              alt=""
              className="ken-burns h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-charcoal-dark via-charcoal-dark/85 to-charcoal-dark/50" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-petrol-dark via-charcoal-dark to-charcoal" />
        )}
        <div className="absolute -right-32 top-0 h-full w-1/2 -skew-x-12 bg-petrol/25" />
      </div>
      <div className="relative mx-auto max-w-content px-4 py-20 sm:px-6 lg:py-28">
        <p className="animate-fade-up font-display text-sm font-semibold uppercase tracking-[0.24em] text-gold">
          {eyebrow}
        </p>
        <h1
          className="animate-fade-up mt-3 font-display text-4xl font-extrabold uppercase leading-tight sm:text-5xl lg:text-6xl"
          style={{ animationDelay: "0.1s" }}
        >
          {title}
        </h1>
        {intro && (
          <p
            className="animate-fade-up mt-5 max-w-2xl text-lg leading-relaxed text-white/85"
            style={{ animationDelay: "0.2s" }}
          >
            {intro}
          </p>
        )}
      </div>
    </section>
  );
}
