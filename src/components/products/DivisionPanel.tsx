"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CaretLeft, CaretRight, Check, Cube, Plus, X } from "@phosphor-icons/react";
import { SHOW_MACHINE } from "@/components/three/EquipmentRoom";
import { CategoryIcon } from "@/components/CategoryIcon";
import { useEnquiry } from "@/lib/enquiry";
import type { ProductCategory } from "@/lib/types";
import { isMoreNote } from "./search";

// One native <dialog> for every division. All eight are in the page's HTML
// (so search engines still read them) and only the open one is shown.
// The browser supplies focus handling, Esc and the inert page behind it.
export function DivisionPanel({
  categories,
  openId,
  onChange,
}: {
  categories: ProductCategory[];
  openId: string | null;
  onChange: (id: string | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Keeps the last division on screen while the panel animates out.
  const lastId = useRef(categories[0].id);
  if (openId) lastId.current = openId;
  const shownId = openId ?? lastId.current;
  const { items: picked } = useEnquiry();
  const index = categories.findIndex((c) => c.id === shownId);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openId && !dialog.open) dialog.showModal();
    if (!openId && dialog.open) dialog.close();
    if (openId) scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [openId]);

  // Click-outside for browsers without `closedby` (Safari).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    let pressedOutside = false;
    const down = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const up = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", down);
    dialog.addEventListener("pointerup", up);
    return () => {
      dialog.removeEventListener("pointerdown", down);
      dialog.removeEventListener("pointerup", up);
    };
  }, []);

  const step = (by: number) =>
    onChange(
      categories[(index + by + categories.length) % categories.length].id
    );

  return (
    <dialog
      ref={dialogRef}
      className="division-panel"
      aria-labelledby={`panel-${shownId}`}
      onClose={() => onChange(null)}
      {...({ closedby: "any" } as object)}
    >
      <div className="relative flex h-full flex-col">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-charcoal-dark text-white transition-colors hover:bg-gold hover:text-charcoal-dark"
        >
          <X size={20} weight="bold" aria-hidden="true" />
        </button>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:overflow-hidden">
          {categories.map((c) => (
            <article
              key={c.id}
              hidden={c.id !== shownId}
              className={c.id === shownId ? "md:grid md:h-full md:grid-cols-[5fr_6fr]" : ""}
            >
              <DivisionPhotos category={c} />
              <DivisionDetails category={c} onClose={() => dialogRef.current?.close()} />
            </article>
          ))}
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-black/10 bg-white px-4 py-3 sm:px-6">
          <div className="flex gap-2">
            <StepButton label="Previous division" onClick={() => step(-1)}>
              <CaretLeft size={18} weight="bold" aria-hidden="true" />
            </StepButton>
            <StepButton label="Next division" onClick={() => step(1)}>
              <CaretRight size={18} weight="bold" aria-hidden="true" />
            </StepButton>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-charcoal-dark transition-colors hover:bg-gold-dark"
          >
            Request a quote{picked.length > 0 && ` (${picked.length})`}
          </Link>
        </footer>
      </div>
    </dialog>
  );
}

function DivisionPhotos({ category: c }: { category: ProductCategory }) {
  return (
    <div className="flex h-52 gap-0.5 bg-white sm:h-64 md:h-full md:min-h-0 md:flex-col">
      {[c.image, c.detailImage].map(
        (src, i) =>
          src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              className={`h-full min-h-0 w-full min-w-0 bg-petrol/10 object-cover ${
                i === 0 ? "flex-[3]" : "flex-[2]"
              }`}
            />
          )
      )}
    </div>
  );
}

// Divisions that have a 3D model elsewhere on the site.
const IN_3D: Record<string, { href: string; label: string; machine?: string }> = {
  ppe: { href: "/#miner", label: "Try the gear on in 3D" },
  "abrasive-pumping": { href: "/products#equipment-slurry-pumps", machine: "slurry-pumps", label: "Look inside a pump in 3D" },
  "industrial-hardware": { href: "/products#equipment-compressors", machine: "compressors", label: "Look inside a compressor in 3D" },
  "lifting-gear": { href: "/products#equipment-tyres", machine: "tyres", label: "See a tyre in 3D" },
  "office-equipment": { href: "/products#equipment-printers", machine: "printers", label: "See a printer in 3D" },
};

function DivisionDetails({ category: c, onClose }: { category: ProductCategory; onClose: () => void }) {
  const { has, toggle } = useEnquiry();
  const model = IN_3D[c.id];
  const items = c.items.filter((item) => !isMoreNote(item));
  const hasMore = items.length < c.items.length;
  return (
    <div className="p-5 sm:p-8 md:overflow-y-auto md:overscroll-contain">
      <h2
        id={`panel-${c.id}`}
        className="flex items-start gap-3 font-display text-2xl font-bold uppercase leading-tight text-charcoal sm:text-3xl md:pr-12"
      >
        <CategoryIcon name={c.icon} className="mt-0.5 h-8 w-8 shrink-0 text-petrol" />
        {c.name}
      </h2>
      <p className="mt-4 leading-relaxed text-charcoal/80">{c.description}</p>
      {model && (
        <Link
          href={model.href}
          onClick={() => {
            if (model.machine) window.dispatchEvent(new CustomEvent(SHOW_MACHINE, { detail: model.machine }));
            onClose();
          }}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-petrol px-5 text-sm font-bold text-petrol transition-colors hover:bg-petrol hover:text-white"
        >
          <Cube size={18} weight="bold" aria-hidden="true" />
          {model.label}
        </Link>
      )}
      <p className="mt-6 text-sm font-semibold text-charcoal">Tap items to add them to your enquiry</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item}>
            <button
              type="button"
              aria-pressed={has(item)}
              onClick={() => toggle(item)}
              className={`flex min-h-10 items-center gap-2 rounded-lg text-left leading-snug transition-colors ${
                has(item) ? "bg-petrol text-white" : "bg-petrol/[0.07] text-charcoal hover:bg-petrol/15"
              } ${items.length > 8 ? "px-3 py-1.5 text-sm" : "px-4 py-2.5"}`}
            >
              {has(item) ? (
                <Check size={14} weight="bold" aria-hidden="true" className="shrink-0" />
              ) : (
                <Plus size={14} weight="bold" aria-hidden="true" className="shrink-0 text-petrol" />
              )}
              {item}
            </button>
          </li>
        ))}
      </ul>
      {hasMore && (
        <p className="mt-4 text-sm text-charcoal/75">
          This is a selection. Ask us about anything not listed.
        </p>
      )}
    </div>
  );
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-full border border-black/15 text-charcoal transition-colors hover:border-petrol hover:bg-petrol hover:text-white"
    >
      {children}
    </button>
  );
}
