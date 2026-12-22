"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowsHorizontal, ArrowCounterClockwise, CaretLeft, CaretRight, Check, Plus } from "@phosphor-icons/react";
import { SectionHeading } from "@/components/SectionHeading";
import { useEnquiry } from "@/lib/enquiry";
import type { ModelsContent } from "@/lib/types";
import type { Viewer } from "./viewer";
import type { Crew, Person } from "./crew";
import { STRIP, centreIn, slide } from "./strip";
import { useNear } from "./useNear";

const PEOPLE: { id: Person; name: string }[] = [
  { id: "male", name: "Man" },
  { id: "female", name: "Woman" },
];

// Footwear is one or the other; the lamp and the print need something to go on.
const SWAPS: Record<string, string> = { boots: "gum-boots", "gum-boots": "boots" };
const NEEDS: Record<string, string> = { "mining-lights": "hard-hats", printing: "vests" };

function toggle(worn: string[], id: string) {
  if (worn.includes(id)) return worn.filter((w) => w !== id && NEEDS[w] !== id);
  const next = worn.filter((w) => w !== SWAPS[id]);
  if (NEEDS[id] && !next.includes(NEEDS[id])) next.push(NEEDS[id]);
  return [...next, id];
}

// Dress a miner in the gear we supply, then ask for a quote on the outfit. The
// list is ordinary HTML and still works if the 3D view cannot load.
export function DressingRoom({ content }: { content: ModelsContent["miner"] }) {
  const { items, tools } = content;
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<{ viewer: Viewer; crew: Crew; mod: typeof import("./crew") } | null>(null);
  const near = useNear(sectionRef);
  const enquiry = useEnquiry();
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [person, setPerson] = useState<Person>("male");
  const [worn, setWorn] = useState<string[]>([]);
  const [tool, setTool] = useState<string | null>(null);
  const [latest, setLatest] = useState<string | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);
  const [print, setPrint] = useState("");

  useEffect(() => {
    if (!near) return;
    let dead = false;
    let viewer: Viewer | null = null;
    (async () => {
      try {
        const [v, mod] = await Promise.all([import("./viewer"), import("./crew")]);
        if (!v.hasWebGL()) throw new Error("WebGL unavailable");
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const crew = new mod.Crew(still);
        await crew.show("male", []);
        if (dead || !canvasRef.current) return;
        viewer = new v.Viewer(canvasRef.current, { view: mod.HOME_VIEW, still, drift: 0.45, floor: 0 });
        viewer.setModel(crew.model, 2.1);
        stage.current = { viewer, crew, mod };
        setState("ready");
      } catch (e) {
        console.error("3D dressing room could not load", e);
        if (!dead) setState("failed");
      }
    })();
    return () => {
      dead = true;
      stage.current = null;
      viewer?.dispose();
    };
  }, [near]);

  useEffect(() => {
    const s = stage.current;
    if (!s || state !== "ready") return;
    let old = false;
    setBusy(true);
    s.crew
      .show(person, worn, tool)
      .then(() => !old && setMissing(false))
      .catch((e) => {
        console.error("A 3D item could not load", e);
        if (!old) setMissing(true);
      })
      .finally(() => {
        if (old) return;
        s.crew.setPerson(person);
        setBusy(false);
      });
    return () => {
      old = true;
    };
  }, [person, worn, tool, state]);

  useEffect(() => {
    stage.current?.crew.setPrint(print.trim() || "Your logo");
  }, [print, state]);

  const look = (id: string | null, held = tool) => {
    const s = stage.current;
    const view = id && s?.mod.CREW_VIEWS[id];
    setFocus(view ? id : null);
    s?.viewer.look(view || s.mod.wholeView(held));
  };

  const pick = (id: string) => {
    const next = toggle(worn, id);
    look(worn.includes(id) ? null : id);
    setWorn(next);
    setLatest(next.includes(id) ? id : (next[next.length - 1] ?? tool));
  };

  // One tool at a time; picking the same one again puts it down.
  const take = (id: string) => {
    const next = tool === id ? null : id;
    look(next, next);
    setTool(next);
    setLatest(next ?? worn[worn.length - 1] ?? null);
  };

  const wearing = items.filter((i) => worn.includes(i.id)).map((i) => i.name);
  const holding = tools.find((t) => t.id === tool)?.name;
  const names = holding ? [...wearing, holding] : wearing;
  const waiting = names.filter((n) => !enquiry.has(n));
  const last = [...items, ...tools].find((i) => i.id === latest);
  const fullKit = items.map((i) => i.id).filter((id) => id !== "gum-boots");

  return (
    <section ref={sectionRef} id="miner" className="overflow-x-clip bg-slate-100">
      <div className="container-lm flex flex-col gap-x-10 py-10 lg:grid lg:items-stretch lg:py-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div
          className={`relative order-2 -mx-4 h-[54svh] max-h-[600px] min-h-[340px] shrink-0 sm:mx-0 lg:order-none lg:sticky lg:top-20 lg:h-[calc(100svh-5rem)] lg:max-h-[780px] lg:min-h-[520px] lg:self-start ${
            state === "failed" ? "hidden" : ""
          }`}
        >
          <canvas
            ref={canvasRef}
            tabIndex={state === "ready" ? 0 : -1}
            role="img"
            aria-label={`3D model of a miner ${
              wearing.length ? `wearing: ${wearing.join(", ")}` : "in a plain shirt and trousers"
            }${holding ? `, with equipment: ${holding}` : ""}. Use the left and right arrow keys to turn it.`}
            className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${
              state === "ready" ? "opacity-100" : "opacity-0"
            }`}
          />
          {state === "loading" && (
            <p className="absolute inset-0 grid place-items-center text-sm font-semibold text-charcoal/70">
              Loading 3D view
            </p>
          )}
          {state === "ready" && (
            <div
              className={`pointer-events-none absolute inset-x-4 flex min-h-11 items-center justify-between text-sm font-semibold text-charcoal/75 ${
                // Clear of the enquiry bar once something is in it.
                enquiry.items.length ? "bottom-0 lg:bottom-20" : "bottom-0 lg:bottom-4"
              }`}
            >
              <span className="flex items-center gap-2">
                {busy ? "Fetching" : <><ArrowsHorizontal size={20} aria-hidden="true" /> Drag to turn</>}
              </span>
              {focus && (
                <button
                  type="button"
                  onClick={() => look(null)}
                  className="pointer-events-auto flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-charcoal shadow-card hover:text-petrol"
                >
                  <ArrowCounterClockwise size={18} weight="bold" aria-hidden="true" /> See the whole person
                </button>
              )}
            </div>
          )}
        </div>

        {/* On a phone the person stands between the two strips of choices. */}
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:justify-center lg:py-16">
          <SectionHeading title={content.title} />
          <p className="mt-4 max-w-md text-charcoal/80">{content.intro}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {state !== "failed" && (
              <fieldset className="flex rounded-full border border-charcoal/20 bg-white p-1">
                <legend className="sr-only">Who to dress</legend>
                {PEOPLE.map((p) => (
                  <label
                    key={p.id}
                    className={`relative grid min-h-11 cursor-pointer place-items-center rounded-full px-5 text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-petrol ${
                      person === p.id ? "bg-petrol text-white" : "text-charcoal hover:text-petrol"
                    }`}
                  >
                    <input
                      type="radio"
                      name="crew"
                      value={p.id}
                      checked={person === p.id}
                      onChange={() => setPerson(p.id)}
                      className="absolute inset-0 cursor-pointer opacity-0"
                    />
                    {p.name}
                  </label>
                ))}
              </fieldset>
            )}
            <button
              type="button"
              onClick={() => {
                setWorn(worn.length ? [] : fullKit);
                setLatest(worn.length ? null : fullKit[fullKit.length - 1]);
                if (worn.length) setTool(null);
                look(null, worn.length ? null : tool);
              }}
              className="min-h-11 text-sm font-bold text-petrol underline decoration-petrol/30 underline-offset-4 hover:decoration-petrol"
            >
              {worn.length ? "Take everything off" : "Put on the full kit"}
            </button>
          </div>

          <Choices items={items} chosen={(id) => worn.includes(id)} onPick={pick} label="Safety gear" className="mt-4 lg:mt-0" />

          {worn.includes("printing") && (
            <label className="order-3 mt-4 block text-sm lg:order-none lg:mt-5 font-semibold text-charcoal">
              Name to print on the vest
              <input
                type="text"
                maxLength={28}
                autoComplete="organization"
                value={print}
                onFocus={() => look("printing")}
                onChange={(e) => setPrint(e.target.value)}
                className="mt-1.5 block h-12 w-full max-w-xs rounded-lg border border-charcoal/50 bg-white px-3 text-base font-normal outline-none focus:border-petrol focus:ring-2 focus:ring-petrol/30"
              />
            </label>
          )}

          <Choices
            items={tools}
            chosen={(id) => id === tool}
            onPick={take}
            label={content.toolsTitle}
            titled
            className="order-3 mt-3 lg:order-none lg:mt-7"
          />

          <div className="order-4 mt-6 flex min-h-[8.5rem] lg:order-none flex-col items-start gap-4 border-l-4 border-gold bg-white p-5">
            <p aria-live="polite" className="text-charcoal/80">
              {last ? (
                <>
                  <strong className="text-charcoal">{last.name}.</strong> {last.body}
                </>
              ) : (
                content.summary
              )}
              {missing && " The 3D view of an item could not load, but you can still ask about it."}
            </p>
            {names.length > 0 &&
              (waiting.length > 0 ? (
                <button
                  type="button"
                  onClick={() => enquiry.add(names)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-bold text-charcoal-dark transition-colors hover:bg-gold-dark"
                >
                  <Plus size={16} weight="bold" aria-hidden="true" />
                  {`Add ${waiting.length} ${waiting.length === 1 ? "item" : "items"} to your enquiry`}
                </button>
              ) : (
                <Link
                  href="/contact/#enquiry"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-petrol px-5 text-sm font-bold text-white transition-colors hover:bg-petrol-dark"
                >
                  <Check size={16} weight="bold" aria-hidden="true" />
                  In your enquiry. Request a quote
                </Link>
              ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Choices({
  items,
  chosen,
  onPick,
  label,
  titled = false,
  className,
}: {
  items: ModelsContent["miner"]["items"];
  chosen: (id: string) => boolean;
  onPick: (id: string) => void;
  label: string;
  /** Shows the label on wide screens too. */
  titled?: boolean;
  className: string;
}) {
  const stripRef = useRef<HTMLUListElement>(null);
  return (
    <div className={`min-w-0 ${className}`}>
      <div className={`flex items-center justify-between ${titled ? "" : "lg:hidden"}`}>
        <h3 className="text-base font-bold text-charcoal">{label}</h3>
        <div className="flex gap-2 lg:hidden">
          {([[-1, "Earlier choices", CaretLeft], [1, "More choices", CaretRight]] as const).map(([by, name, Icon]) => (
            <button
              key={name}
              type="button"
              aria-label={`${name}: ${label}`}
              onClick={() => slide(stripRef.current, by)}
              className="grid h-11 w-11 place-items-center rounded-full bg-white text-petrol shadow-card transition-colors hover:bg-petrol hover:text-white"
            >
              <Icon size={18} weight="bold" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <ul ref={stripRef} aria-label={label} className={`${STRIP} mt-2 lg:mt-4 lg:grid-cols-3`}>
        {items.map((i) => {
          const on = chosen(i.id);
          return (
            <li key={i.id} className="flex w-48 shrink-0 snap-center lg:w-auto">
              <button
                type="button"
                aria-pressed={on}
                onClick={(e) => {
                  onPick(i.id);
                  centreIn(stripRef.current, e.currentTarget.parentElement);
                }}
                className={`relative flex w-full items-center gap-2.5 rounded-lg border-2 bg-white p-2 text-left text-sm font-semibold leading-tight text-charcoal transition-colors ${
                  on ? "border-petrol" : "border-transparent hover:border-petrol/40"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/gear/${i.id}.webp`} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0" />
                <span className="min-w-0 flex-1 max-lg:py-2 max-lg:pr-5">{i.name}</span>
                <span
                  aria-hidden="true"
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full max-lg:absolute max-lg:right-1 max-lg:top-1 ${
                    on ? "bg-petrol text-white" : "text-charcoal/50"
                  }`}
                >
                  {on ? <Check size={12} weight="bold" /> : <Plus size={14} weight="bold" />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
