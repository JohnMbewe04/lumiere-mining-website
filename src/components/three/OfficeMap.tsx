"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin } from "@phosphor-icons/react";
import { site, formatAddress } from "@/lib/content";
import type { Viewer } from "./viewer";
import { useNear } from "./useNear";

type Place = "region" | "office";
type Stage = { viewer: Viewer; setNear: (v: boolean) => void; views: typeof import("./terrain")["MAP_VIEWS"] };

const LABELS = { office: "Lumiere Mining", kitwe: "Kitwe", mufulira: "Mufulira" };
const query = encodeURIComponent(site.contact.mapQuery);

// Satellite view of the Copperbelt that flies in to Kitwe. If 3D is not
// available the ordinary Google map is shown in its place.
export function OfficeMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const near = useNear(sectionRef);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [place, setPlace] = useState<Place>("region");

  useEffect(() => {
    if (!near) return;
    let dead = false;
    let viewer: Viewer | null = null;
    let io: IntersectionObserver | null = null;
    (async () => {
      try {
        const [v, mod] = await Promise.all([import("./viewer"), import("./terrain")]);
        if (!v.hasWebGL()) throw new Error("WebGL unavailable");
        const map = await mod.createTerrain();
        const canvas = canvasRef.current;
        if (dead || !canvas) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        viewer = new v.Viewer(canvas, { view: mod.MAP_VIEWS.region, still, drift: 0.12 });
        viewer.setModel(map.model, 5);
        canvas.parentElement!
          .querySelectorAll<HTMLElement>("[data-spot]")
          .forEach((el) => viewer!.marker(el.dataset.spot!, el));
        stage.current = { viewer, setNear: map.setNear, views: mod.MAP_VIEWS };
        setState("ready");
        // Fly in once, the first time most of the map is on screen.
        io = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            io?.disconnect();
            window.setTimeout(() => !dead && setPlace("office"), still ? 0 : 900);
          },
          { threshold: 0.55 }
        );
        io.observe(canvas);
      } catch (e) {
        console.error("3D map could not load", e);
        if (!dead) setState("failed");
      }
    })();
    return () => {
      dead = true;
      io?.disconnect();
      stage.current = null;
      viewer?.dispose();
    };
  }, [near]);

  useEffect(() => {
    const s = stage.current;
    if (!s || state !== "ready") return;
    s.setNear(place === "office");
    s.viewer.aim(s.views[place]);
  }, [place, state]);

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
          <>
            <canvas
              ref={canvasRef}
              tabIndex={state === "ready" ? 0 : -1}
              role="img"
              aria-label="Satellite view of the Copperbelt with Lumiere Mining marked in Kitwe. Use the left and right arrow keys to turn it."
              className={`h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${
                state === "ready" ? "opacity-100" : "opacity-0"
              }`}
            />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {Object.entries(LABELS).map(([id, name]) => (
                <span key={id} data-spot={id} data-far="true" className={`spot tag invisible absolute left-0 top-0 ${id === "office" ? "tag-gold" : ""}`}>
                  <span>{name}</span>
                </span>
              ))}
            </div>
          </>
        )}
        {state === "ready" && (
          <div className="absolute right-4 top-4 flex rounded-full bg-charcoal-dark/80 p-1 sm:right-6 sm:top-6">
            {(["region", "office"] as const).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={place === p}
                onClick={() => setPlace(p)}
                className={`min-h-11 rounded-full px-4 text-sm font-bold transition-colors ${
                  place === p ? "bg-gold text-charcoal-dark" : "text-white hover:text-gold"
                }`}
              >
                {p === "region" ? "Copperbelt" : "Our office"}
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
          <p className="mt-1 text-white/85">{formatAddress()}. The marker shows the area, not the exact building.</p>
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
          Contains modified Copernicus Sentinel data 2026. Terrain heights from AWS Terrain Tiles (SRTM, courtesy of the
          U.S. Geological Survey).
        </p>
      )}
    </section>
  );
}
