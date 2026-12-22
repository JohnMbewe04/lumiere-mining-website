"use client";

import { useCallback, useEffect, useState } from "react";
import type { ProductsContent } from "@/lib/types";
import { DivisionTiles } from "./DivisionTiles";
import { DivisionPanel } from "./DivisionPanel";
import { CatalogueSearch } from "./CatalogueSearch";

// Products & Services page body. Holds the one piece of shared state: which
// division's panel is open. Tiles, search results and links such as
// /products#ppe all open the same panel.
export function ProductsExplorer({ products }: { products: ProductsContent }) {
  const { categories, catalogue } = products;
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (categories.some((c) => c.id === id)) setOpenId(id);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [categories]);

  // Keep the address shareable without adding a history entry per click.
  const show = useCallback((id: string | null) => {
    setOpenId(id);
    const { pathname, search } = window.location;
    window.history.replaceState(
      window.history.state,
      "",
      `${pathname}${search}${id ? `#${id}` : ""}`
    );
  }, []);

  return (
    <>
      <section className="py-14 sm:py-20" aria-label="Divisions">
        <div className="container-lm">
          <DivisionTiles categories={categories} onOpen={show} />
        </div>
      </section>

      <CatalogueSearch
        categories={categories}
        catalogue={catalogue}
        onOpenDivision={show}
      />

      <DivisionPanel categories={categories} openId={openId} onChange={show} />
    </>
  );
}
