import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ProductGrid } from "@/components/ProductGrid";
import { Reveal } from "@/components/Reveal";
import { CTA } from "@/components/CTA";
import { products } from "@/lib/content";
import type { SupplyList } from "@/lib/types";

export const metadata: Metadata = {
  title: "Products & Services",
  description:
    "Eight specialised divisions - construction, electrical, fabrication, PPE, pumping, lifting gear, office equipment and industrial hardware - plus a full supplies and trading catalogue.",
};

export default function ProductsPage() {
  const { trading, services, instrumentation } = products.supplies;

  return (
    <>
      <PageHero
        eyebrow="Products & Services"
        title="Everything the Mine Needs"
        intro="Filter our eight core divisions below, then browse the full supplies, trading and instrumentation catalogue further down the page."
        image="/images/div-construction.jpg"
      />

      <section className="py-20">
        <div className="container-lm">
          <ProductGrid categories={products.categories} />
        </div>
      </section>

      {/* Full catalogue lists */}
      <section className="bg-slate-50 py-20">
        <div className="container-lm">
          <SectionHeading title="Supplies, Trading & Instrumentation" />
          <p className="mt-4 max-w-2xl text-charcoal/70">
            We procure, sell and service an extensive catalogue of industrial
            items. A selection is listed below - if you don&apos;t see what you
            need, simply ask.
          </p>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {[trading, services, instrumentation].map((list, i) => (
              <Reveal key={list.title} delay={i * 100}>
                <CatalogueColumn list={list} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </>
  );
}

function CatalogueColumn({ list }: { list: SupplyList }) {
  return (
    <div className="rounded-xl border border-black/5 bg-white p-6 shadow-card">
      <h3 className="font-display text-lg font-bold uppercase text-petrol">
        {list.title}
      </h3>
      <p className="mt-1 text-sm text-charcoal/60">{list.intro}</p>
      <ul className="mt-4 space-y-2 border-t border-black/5 pt-4">
        {list.items.map((item) => (
          <li key={item} className="flex gap-2 text-sm leading-snug text-charcoal/80">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
