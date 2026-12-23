"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "@phosphor-icons/react";
import { site, formatAddress } from "@/lib/content";
import { useNear } from "../three/useNear";
import type { Place } from "./copperbelt";

type Live = Awaited<ReturnType<typeof import("./copperbelt")["createMap"]>>;

const PLACES: [Place, string][] = [
  ["region", "Copperbelt"],
  ["kitwe", "Kitwe"],
  ["office", "Our office"],
];
const query = encodeURIComponent(site.contact.mapQuery);

// Live 3D map of the Copperbelt that flies in to Kitwe. If 3D is not available
// the ordinary Google map is shown in its place.
export function OfficeMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const live = useRef<Live | null>(null);
  const near = useNear(sectionRef);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [place, setPlace] = useState<Place>("region");

  const show = (p: Place) => {
    setPlace(p);
    live.current?.go(p);
  };

  useEffect(() => {
    if (!near) return;
    let dead = false;
    let io: IntersectionObserver | null = null;
    let wait = 0;
    (async () => {
      try {
        const { createMap } = await import("./copperbelt");
        const box = boxRef.current;
        if (dead || !box) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const pin = document.createElement("div");
        pin.className = "map-pin";
        const name = document.createElement("span");
        name.textContent = "Lumiere Mining";
        pin.append(name);
        const made = await createMap(box, pin, still);
        if (dead) return made.map.remove();
        live.current = made;
        const { map } = made;
        map.getCanvas().setAttribute(
          "aria-label",
          "3D map of the Copperbelt with Lumiere Mining marked in Kitwe. Use the arrow keys to move, plus and minus to zoom, and Shift with the arrow keys to turn and tilt."
        );
        let shown = false;
        const ready = () => {
          if (dead || shown) return;
          shown = true;
          window.clearTimeout(wait);
          setState("ready");
          if (still) return;
          // Show the whole Copperbelt first, then fly in once, unless the
          // visitor has already taken over.
          let theirs = false;
          const took = () => {
            theirs = true;
            io?.disconnect();
          };
          sectionRef.current?.addEventListener("pointerdown", took, { once: true });
          sectionRef.current?.addEventListener("keydown", took, { once: true });
          map.on("movestart", (e) => e.originalEvent && took());
          io = new IntersectionObserver(
            ([e]) => {
              if (!e.isIntersecting) return;
              io?.disconnect();
              wait = window.setTimeout(() => {
                if (dead || theirs) return;
                setPlace("office");
                made.go("office");
              }, 3500);
            },
            { threshold: 0.55 }
          );
          io.observe(box);
        };
        map.once("load", ready);
        // Slow connection: show what has arrived rather than an empty box.
        wait = window.setTimeout(ready, 6000);
      } catch (e) {
        console.error("3D map could not load", e);
        if (!dead) setState("failed");
      }
    })();
    return () => {
      dead = true;
      window.clearTimeout(wait);
      io?.disconnect();
      live.current?.map.remove();
      live.current = null;
    };
  }, [near]);

  return (
    <section ref={sectionRef} aria-labelledby="map-title" className="relative bg-petrol-dark text-white">
      <div className="relative h-[62svh] min-h-[420px] lg:h-[620px]">
        {state === "failed" ? (
          <iframe
            title={`Map of ${site.name}`}
            src={`https://maps.google.com/maps?q=${query}&z=13&output=embed`}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          // The map adds classes to its own box, so the fade sits on a wrapper.
          <div className={`h-full w-full transition-opacity duration-700 ${state === "ready" ? "opacity-100" : "opacity-0"}`}>
            <div ref={boxRef} className="h-full w-full" />
          </div>
        )}
        {state === "ready" && (
          <div className="absolute left-4 top-4 z-10 flex rounded-full bg-charcoal-dark/80 p-1 sm:left-6 sm:top-6">
            {PLACES.map(([p, label]) => (
              <button
                key={p}
                type="button"
                aria-pressed={place === p}
                onClick={() => show(p)}
                className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors ${
                  place === p ? "bg-gold text-charcoal-dark" : "text-white hover:text-gold"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="container-lm flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="map-title" className="flex items-center gap-2 font-display text-2xl font-bold">
            <MapPin size={24} weight="fill" aria-hidden="true" className="text-gold" /> Find us in Kitwe
          </h2>
          <p className="mt-1 text-white/85">{formatAddress()}. The marker shows Luela Street, not the exact building.</p>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 self-start rounded-full bg-gold px-6 py-3 font-bold text-charcoal-dark hover:bg-gold-dark"
        >
          Open in Google Maps
        </a>
      </div>
      {state !== "failed" && (
        <p className="container-lm pb-4 text-xs text-white/70">
          Map data from{" "}
          <a href="https://www.openstreetmap.org/copyright" className="underline hover:text-white">OpenStreetMap</a>, served by{" "}
          <a href="https://openfreemap.org" className="underline hover:text-white">OpenFreeMap</a> and{" "}
          <a href="https://www.openmaptiles.org" className="underline hover:text-white">OpenMapTiles</a>. Contains modified
          Copernicus Sentinel data 2026. Heights from AWS Terrain Tiles (SRTM, courtesy of the U.S. Geological Survey), shown
          taller than life. Province border from Zambia Data Hub and geoBoundaries (CC BY 4.0).
        </p>
      )}
    </section>
  );
}
