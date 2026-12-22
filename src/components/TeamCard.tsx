import { CaretDown } from "@phosphor-icons/react/dist/ssr";
import type { TeamMember } from "@/lib/types";

// Leadership card: who they are and what they bring at a glance, with the full
// profile behind a native disclosure. Add "photo" in content/team.json to swap
// the initials for a portrait.
export function TeamCard({ member }: { member: TeamMember }) {
  const initials = member.name
    .split(" ")
    .map((n) => n[0])
    .filter((_, i, all) => i === 0 || i === all.length - 1)
    .join("");

  return (
    <article className="overflow-hidden rounded-2xl bg-slate-100">
      <div className="grid grid-cols-[7.5rem_1fr] sm:grid-cols-[11rem_1fr]">
        <div className="relative min-h-[11rem] bg-petrol sm:min-h-[14rem]">
          {member.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.photo} alt={member.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-5xl font-bold text-white sm:text-7xl">
              {initials}
            </span>
          )}
        </div>
        <div className="flex flex-col justify-center p-5 sm:p-6">
          <h2 className="font-display text-2xl font-bold leading-tight text-charcoal sm:text-3xl">{member.name}</h2>
          <p className="mt-1 font-semibold text-petrol">{member.role}</p>
          <p className="mt-1 text-sm text-charcoal/80">{member.qualification}</p>
        </div>
      </div>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 border-t border-charcoal/10 p-5 sm:p-6">
        <div>
          <dt className="sr-only">{member.highlight.label}</dt>
          <dd>
            <span className="block font-display text-4xl font-bold leading-none text-charcoal">{member.highlight.value}</span>
            <span aria-hidden="true" className="mt-1 block text-sm text-charcoal/80">
              {member.highlight.label}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-charcoal">{member.background.label}</dt>
          <dd>
            <ul className="mt-2 flex flex-wrap gap-2">
              {member.background.items.map((x) => (
                <li key={x} className="rounded-lg bg-white px-3 py-1.5 text-sm text-charcoal">
                  {x}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <details className="group border-t border-charcoal/10">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 font-bold text-petrol hover:text-petrol-dark sm:px-6 [&::-webkit-details-marker]:hidden">
          <span>
            Full profile<span className="sr-only"> of {member.name}</span>
          </span>
          <CaretDown size={18} weight="bold" aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <p className="px-5 pb-6 leading-relaxed text-charcoal/85 sm:px-6">{member.bio}</p>
      </details>
    </article>
  );
}
