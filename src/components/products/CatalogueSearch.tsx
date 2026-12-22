"use client";

import { Fragment, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CaretDown, Check, MagnifyingGlass, Plus, X } from "@phosphor-icons/react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SectionHeading } from "@/components/SectionHeading";
import { useEnquiry } from "@/lib/enquiry";
import type { Catalogue, CatalogueGroup, ProductCategory } from "@/lib/types";
import { buildIndex, search, toMatchers, type Entry } from "./search";

// Searchable catalogue. Empty box: icon groups that open in place.
// Anything typed: matches from the groups and the divisions together.
export function CatalogueSearch({
  categories,
  catalogue,
  onOpenDivision,
}: {
  categories: ProductCategory[];
  catalogue: Catalogue;
  onOpenDivision: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query);

  // Pick up anything typed while the page was still loading its scripts.
  useEffect(() => {
    if (inputRef.current?.value) setQuery(inputRef.current.value);
  }, []);

  const index = useMemo(
    () => buildIndex(categories, catalogue),
    [categories, catalogue]
  );
  const matchers = useMemo(
    () => toMatchers(deferred, catalogue.searchAliases),
    [deferred, catalogue.searchAliases]
  );
  const results = useMemo(
    () => (matchers ? search(index, matchers) : null),
    [index, matchers]
  );

  const setAndFocus = (value: string) => {
    setQuery(value);
    inputRef.current?.focus();
  };

  return (
    <section id="catalogue" className="bg-slate-100 py-14 sm:py-20">
      <div className="container-lm">
        <SectionHeading title="Find an Item" />

        <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-8">
          <label htmlFor="catalogue-query" className="block font-semibold text-charcoal">
            Search everything we supply and service
          </label>
          <div className="relative mt-2">
            <MagnifyingGlass
              size={24}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-petrol"
            />
            <input
              ref={inputRef}
              id="catalogue-query"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="catalogue-input h-16 w-full rounded-xl border-2 border-petrol/30 bg-white pl-14 pr-14 text-lg text-charcoal outline-none transition-colors focus:border-petrol focus:ring-4 focus:ring-petrol/15"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setAndFocus("")}
                className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-charcoal/70 hover:bg-slate-100 hover:text-charcoal"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="text-charcoal/75">Try</span>
            {catalogue.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setAndFocus(s)}
                className="py-1.5 font-semibold text-petrol underline decoration-petrol/30 underline-offset-4 hover:decoration-petrol"
              >
                {s}
              </button>
            ))}
          </div>
        </form>

        <p role="status" className={results?.length ? "mt-8 font-semibold text-charcoal" : "sr-only"}>
          {results &&
            (results.length === 1 ? "1 item found" : `${results.length} items found`)}
        </p>

        {results && matchers ? (
          results.length > 0 ? (
            <Results
              results={results}
              matchers={matchers}
              onOpenDivision={onOpenDivision}
            />
          ) : (
            <div className="mt-8 rounded-2xl bg-white p-6 sm:p-8">
              <p className="text-lg font-semibold text-charcoal">
                “{deferred.trim()}” is not on our list
              </p>
              <p className="mt-1 text-charcoal/80">
                We list a selection here. Send us the item and we will check.
              </p>
              <Link
                href="/contact"
                className="mt-5 inline-block rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-charcoal-dark hover:bg-gold-dark"
              >
                Ask about an item
              </Link>
            </div>
          )
        ) : null}

        {/* Dense flow puts an open group's list directly under its own row. */}
        <div
          hidden={Boolean(results)}
          className={
            results
              ? ""
              : "mt-8 grid grid-flow-row-dense grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
          }
        >
          {catalogue.groups.map((g) => (
            <Group
              key={g.id}
              group={g}
              open={openGroup === g.id}
              onToggle={() => setOpenGroup(openGroup === g.id ? null : g.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function Group({
  group,
  open,
  onToggle,
}: {
  group: CatalogueGroup;
  open: boolean;
  onToggle: () => void;
}) {
  const panelId = `group-${group.id}`;
  return (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex min-h-[8.5rem] flex-col items-start justify-between gap-3 rounded-2xl p-4 text-left transition-colors duration-200 sm:p-5 ${
          open
            ? "bg-petrol text-white"
            : "bg-white text-charcoal hover:bg-petrol/10"
        }`}
      >
        <span className="flex w-full items-start justify-between">
          <CategoryIcon
            name={group.icon}
            className={`h-10 w-10 ${open ? "text-gold" : "text-petrol"}`}
          />
          <CaretDown
            size={18}
            weight="bold"
            aria-hidden="true"
            className={`mt-1 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </span>
        <span>
          <span className="block font-display text-base font-bold uppercase leading-tight sm:text-lg">
            {group.name}
          </span>
          <span className={`text-sm ${open ? "text-white/85" : "text-charcoal/75"}`}>
            {group.items.length} items
          </span>
        </span>
      </button>
      <div id={panelId} hidden={!open} className="col-span-full">
        <div className="rounded-2xl bg-white p-4 sm:p-6">
          <p className="px-2 text-sm font-semibold text-charcoal">Tap items to add them to your enquiry</p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
            {group.items.map((item) => (
              <li key={item} className="flex">
                <PickItem item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

/** One catalogue item: tap to add it to the enquiry, tap again to take it off. */
function PickItem({ item }: { item: string }) {
  const { has, toggle } = useEnquiry();
  const on = has(item);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(item)}
      className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-[0.95rem] leading-snug transition-colors ${
        on ? "bg-petrol text-white" : "text-charcoal hover:bg-petrol/10"
      }`}
    >
      <span
        aria-hidden="true"
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${on ? "bg-white text-petrol" : "bg-petrol/10 text-petrol"}`}
      >
        {on ? <Check size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
      </span>
      {item}
    </button>
  );
}

function Results({
  results,
  matchers,
  onOpenDivision,
}: {
  results: Entry[];
  matchers: RegExp[];
  onOpenDivision: (id: string) => void;
}) {
  return (
    <ul className="mt-3 grid gap-2 md:grid-cols-2">
      {results.map((r) => (
        <li key={r.key} className="flex items-center gap-4 rounded-xl bg-white p-4">
          <CategoryIcon name={r.icon} className="h-8 w-8 shrink-0 text-petrol" />
          <div className="min-w-0 flex-1">
            <p className="leading-snug text-charcoal">
              <Highlight text={r.item} matchers={matchers} />
            </p>
            {r.divisionId ? (
              <button
                type="button"
                onClick={() => onOpenDivision(r.divisionId!)}
                className="mt-0.5 py-0.5 text-left text-sm font-semibold text-petrol underline decoration-petrol/30 underline-offset-4 hover:decoration-petrol"
              >
                {r.source}
              </button>
            ) : (
              <p className="mt-0.5 py-0.5 text-sm text-charcoal/75">{r.source}</p>
            )}
          </div>
          <AddItem item={r.item} />
        </li>
      ))}
    </ul>
  );
}

function AddItem({ item }: { item: string }) {
  const { has, toggle } = useEnquiry();
  const on = has(item);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`${on ? "In your enquiry" : "Add to enquiry"}: ${item}`}
      onClick={() => toggle(item)}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition-colors ${
        on ? "bg-petrol text-white hover:bg-petrol-dark" : "bg-gold text-charcoal-dark hover:bg-gold-dark"
      }`}
    >
      {on ? <Check size={14} weight="bold" aria-hidden="true" /> : <Plus size={14} weight="bold" aria-hidden="true" />}
      {on ? "Added" : "Add"}
    </button>
  );
}

function Highlight({ text, matchers }: { text: string; matchers: RegExp[] }) {
  const pattern = new RegExp(`(${matchers.map((m) => m.source).join("|")})`, "giu");
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-sm bg-gold/50 text-inherit">
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}
