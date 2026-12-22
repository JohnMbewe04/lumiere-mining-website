import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ProductsExplorer } from "@/components/products/ProductsExplorer";
import { EquipmentRoom } from "@/components/three/EquipmentRoom";
import { CTA } from "@/components/CTA";
import { models, products } from "@/lib/content";

export const metadata: Metadata = {
  title: "Products & Services",
  description:
    "Eight specialised divisions - construction, electrical, fabrication, PPE, pumping, lifting gear, office equipment and industrial hardware - plus a full supplies and trading catalogue.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHero
        eyebrow="Products & Services"
        title="Everything the Mine Needs"
        intro="Pick a division to see what it covers, or search for the item you need."
        image="/images/quarry-loader.jpg"
      />
      <ProductsExplorer products={products} />
      <EquipmentRoom content={models.equipment} />
      <CTA />
    </>
  );
}
