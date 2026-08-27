import type { TeamMember } from "@/lib/types";

// Leadership profile card. Uses initials in a monogram tile in place of a
// photo - swap the tile for an <Image> if headshots become available.
export function TeamCard({ member }: { member: TeamMember }) {
  const initials = member.name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("");

  return (
    <article className="flex flex-col rounded-xl border border-black/5 bg-white p-6 shadow-card">
      <div className="flex items-center gap-4">
        <span
          className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-petrol to-petrol-dark font-display text-xl font-bold text-white"
          aria-hidden="true"
        >
          {initials}
        </span>
        <div>
          <h3 className="font-display text-xl font-bold text-charcoal">
            {member.name}
          </h3>
          <p className="text-sm font-semibold text-steel">{member.role}</p>
          <p className="mt-0.5 inline-block rounded bg-gold/15 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-gold-dark">
            {member.qualification}
          </p>
        </div>
      </div>
      <p className="mt-5 text-sm leading-relaxed text-charcoal/70">
        {member.bio}
      </p>
    </article>
  );
}
