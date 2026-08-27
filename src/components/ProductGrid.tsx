"use client";

import { useState } from "react";
import { CategoryIcon } from "./CategoryIcon";
import type { ProductCategory } from "@/lib/types";

interface Props {
  categories: ProductCategory[];
}

// Interactive, filterable catalogue of the eight product/service divisions.
// Each card is image-led with a hover zoom; selecting a filter narrows the grid.
export function ProductGrid({ categories }: Props) {
  const [active, setActive] = useState<string>("all");

  const visible =
    active === "all" ? categories : categories.filter((c) => c.id === active);

  return (
    <div>
      {/* Filter bar */}
      <div className="mb-10 flex flex-wrap gap-2">
        <FilterButton
          label="All"
          selected={active === "all"}
          onClick={() => setActive("all")}
        />
        {categories.map((c) => (
          <FilterButton
            key={c.id}
            label={c.name}
            selected={active === c.id}
            onClick={() => setActive(c.id)}
          />
        ))}
      </div>

      {/* Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((c) => (
          <article
            key={c.id}
            id={c.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
          >
            {/* Image header */}
            <div className="relative h-44 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-dark/85 via-charcoal-dark/25 to-transparent" />
              <span className="absolute left-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-white/95 text-petrol shadow">
                <CategoryIcon name={c.icon} />
              </span>
              <div className="absolute inset-x-4 bottom-3">
                <h3 className="font-display text-lg font-bold uppercase leading-tight text-white drop-shadow">
                  {c.name}
                </h3>
                <p className="text-sm font-medium text-gold">{c.tagline}</p>
              </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-6">
              <p className="text-sm leading-relaxed text-charcoal/70">
                {c.description}
              </p>
              <ul className="mt-5 space-y-2 border-t border-black/5 pt-5">
                {c.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-sm leading-snug text-charcoal/80"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function FilterButton({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        selected
          ? "border-petrol bg-petrol text-white"
          : "border-black/10 bg-white text-charcoal/70 hover:border-petrol hover:text-petrol"
      }`}
    >
      {label}
    </button>
  );
}
