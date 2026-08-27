// Brand mark for Lumiere Mining Limited - a geometric interpretation of the
// stepped-mountain symbol from the printed Company Profile. Uses `currentColor`
// so it inverts automatically on dark backgrounds.

interface LogoProps {
  className?: string;
  withWordmark?: boolean;
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 130"
      role="img"
      aria-label="Lumiere Mining mountain mark"
      className={className}
      fill="currentColor"
    >
      {/* Solid mountain peak */}
      <path d="M112 8 L214 120 L92 120 Z" />
      {/* Stepped strata rising to the peak */}
      <rect x="6" y="104" width="150" height="14" rx="2" />
      <rect x="30" y="82" width="112" height="14" rx="2" />
      <rect x="52" y="60" width="78" height="14" rx="2" />
      <rect x="72" y="38" width="46" height="14" rx="2" />
      <rect x="90" y="18" width="18" height="12" rx="2" />
    </svg>
  );
}

export function Logo({ className = "", withWordmark = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoMark className="h-9 w-auto shrink-0" />
      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold uppercase tracking-tight">
            Lumiere Mining
          </span>
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] opacity-80">
            Your Trusted Partner in Mining Industry
          </span>
        </span>
      )}
    </span>
  );
}
