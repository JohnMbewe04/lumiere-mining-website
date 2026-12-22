"use client";

import { Check, Plus } from "@phosphor-icons/react";
import { useEnquiry } from "@/lib/enquiry";

/** Adds an item to the enquiry list, or takes it off again. */
export function EnquiryButton({ item, className = "" }: { item: string; className?: string }) {
  const { has, toggle } = useEnquiry();
  const on = has(item);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => toggle(item)}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors ${
        on
          ? "bg-petrol text-white hover:bg-petrol-dark"
          : "bg-gold text-charcoal-dark hover:bg-gold-dark"
      } ${className}`}
    >
      {on ? <Check size={16} weight="bold" aria-hidden="true" /> : <Plus size={16} weight="bold" aria-hidden="true" />}
      {on ? "In your enquiry" : "Add to enquiry"}
    </button>
  );
}
