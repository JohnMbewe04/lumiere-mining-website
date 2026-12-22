import { Plus } from "@phosphor-icons/react";
import { LoopClip } from "@/components/LoopClip";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { ProductCategory } from "@/lib/types";

// Photo mosaic of the divisions. The first tile is large and the eighth wide,
// which fills the grid exactly with eight; any extra divisions follow as
// ordinary tiles.
const span = (i: number) => {
  if (i === 0) return "col-span-2 lg:row-span-2";
  if (i === 7) return "col-span-2";
  return "";
};

export function DivisionTiles({
  categories,
  onOpen,
}: {
  categories: ProductCategory[];
  onOpen: (id: string) => void;
}) {
  return (
    <ul className="grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:gap-4 lg:grid-cols-4">
      {categories.map((c, i) => {
        const big = i === 0;
        return (
          <li key={c.id} id={c.id} className={span(i)}>
            <button
              type="button"
              onClick={() => onOpen(c.id)}
              aria-haspopup="dialog"
              className="group relative flex h-full w-full flex-col justify-end overflow-hidden rounded-2xl bg-charcoal text-left text-white focus-visible:outline-offset-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.image}
                alt=""
                loading={i < 5 ? "eager" : "lazy"}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
              />
              {c.video && <LoopClip src={c.video} />}
              <span className="absolute inset-0 bg-gradient-to-t from-charcoal-dark/95 from-10% via-charcoal-dark/60 via-45% to-transparent to-80%" />
              <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-charcoal-dark/70 text-white transition-colors duration-300 group-hover:bg-gold group-hover:text-charcoal-dark sm:right-4 sm:top-4">
                <Plus size={18} weight="bold" aria-hidden="true" />
              </span>
              <span className="relative block p-4 sm:p-5">
                <CategoryIcon
                  name={c.icon}
                  className={`mb-2 text-gold ${big ? "h-9 w-9" : "h-7 w-7"}`}
                />
                <span
                  className={`block font-display font-bold uppercase leading-tight ${
                    big ? "text-2xl lg:text-4xl" : "text-base sm:text-lg"
                  }`}
                >
                  {c.name}
                </span>
                <span
                  className={`mt-1 text-sm leading-snug text-white/85 ${
                    big ? "block" : "hidden sm:block"
                  }`}
                >
                  {c.tagline}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
