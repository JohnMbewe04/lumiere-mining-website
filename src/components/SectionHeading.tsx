// Reusable section heading modelled on the Company Profile's two-line style:
// a light "eyebrow" line above a bold display title, with a coloured rule.

interface Props {
  eyebrow?: string;
  title: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  align = "left",
  tone = "dark",
  className = "",
}: Props) {
  const isCenter = align === "center";
  return (
    <div
      className={`${isCenter ? "text-center" : ""} ${className}`}
    >
      <div className={`flex ${isCenter ? "flex-col items-center" : "items-stretch gap-4"}`}>
        {!isCenter && <span className="w-1.5 rounded bg-gold" aria-hidden="true" />}
        <div>
          {eyebrow && (
            <p
              className={`font-display text-sm font-medium uppercase tracking-[0.2em] ${
                tone === "light" ? "text-white/70" : "text-steel"
              }`}
            >
              {eyebrow}
            </p>
          )}
          <h2
            className={`font-display text-3xl font-extrabold uppercase leading-tight sm:text-4xl ${
              tone === "light" ? "text-white" : "text-charcoal"
            }`}
          >
            {title}
          </h2>
        </div>
      </div>
      {isCenter && <span className="mx-auto mt-4 block h-1 w-16 rounded bg-gold" aria-hidden="true" />}
    </div>
  );
}
