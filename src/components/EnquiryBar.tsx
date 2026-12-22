"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardText } from "@phosphor-icons/react";
import { useEnquiry } from "@/lib/enquiry";

export const countLabel = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

/** Follows the visitor round the site once they have picked something. */
export function EnquiryBar() {
  const { items } = useEnquiry();
  const pathname = usePathname();
  if (!items.length || pathname.startsWith("/contact")) return null;
  return (
    <>
    {/* Room at the end of the page so the bar never hides the footer. */}
    <div aria-hidden="true" className="h-20 bg-charcoal-dark" />
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <Link
        href="/contact/#enquiry"
        className="animate-fade-up pointer-events-auto flex min-h-12 items-center gap-3 whitespace-nowrap rounded-full bg-charcoal-dark py-1.5 pl-5 pr-1.5 text-white shadow-xl ring-1 ring-white/15"
      >
        <ClipboardText size={20} aria-hidden="true" className="text-gold" />
        <span className="text-sm font-semibold">{countLabel(items.length)}
          <span className="max-sm:sr-only"> in your enquiry</span></span>
        <span className="rounded-full bg-gold px-4 py-2 text-sm font-bold text-charcoal-dark">Request a quote</span>
      </Link>
    </div>
    </>
  );
}
