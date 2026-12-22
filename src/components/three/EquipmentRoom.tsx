"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowsHorizontal, CaretLeft, CaretRight, Pause, Play } from "@phosphor-icons/react";
import { SectionHeading } from "@/components/SectionHeading";
import { EnquiryButton } from "@/components/EnquiryButton";
import { useEnquiry } from "@/lib/enquiry";
import type { ModelsContent } from "@/lib/types";
import type { Viewer } from "./viewer";
import type { Showroom } from "./machines";
import { STRIP, centreIn } from "./strip";
import { useNear } from "./useNear";

/** Sent by links elsewhere on the page that want a certain machine shown. */
export const SHOW_MACHINE = "show-machine";

// Six machines, one stage. The names and descriptions are ordinary HTML and
// still work if the 3D view cannot load.
export function EquipmentRoom({ content }: { content: ModelsContent["equipment"] }) {
  const { machines } = content;
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<{ viewer: Viewer; room: Showroom; mod: typeof import("./machines") } | null>(null);
  const near = useNear(sectionRef);
  const enquiry = useEnquiry();
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [id, setId] = useState(machines[0].id);
  const [open, setOpen] = useState(false);
  const [running, setRunning] = useState(true);
  const stripRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);
  const machine = machines.find((m) => m.id === id)!;

  const choose = (next: string) => {
    setId(next);
    setOpen(false);
  };

  useEffect(() => {
    const ask = (next: string) => {
      if (!machines.some((m) => m.id === next)) return;
      setId(next);
      setOpen(false);
    };
    const onAsk = (e: Event) => ask((e as CustomEvent<string>).detail);
    ask(location.hash.replace("#equipment-", ""));
    window.addEventListener(SHOW_MACHINE, onAsk);
    return () => window.removeEventListener(SHOW_MACHINE, onAsk);
  }, [machines]);

  useEffect(() => {
    if (!near) return;
    let dead = false;
    let viewer: Viewer | null = null;
    (async () => {
      try {
        const [v, mod] = await Promise.all([import("./viewer"), import("./machines")]);
        if (!v.hasWebGL()) throw new Error("WebGL unavailable");
        if (dead || !canvasRef.current) return;
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const room = new mod.Showroom(still);
        const canvas = canvasRef.current;
        viewer = new v.Viewer(canvas, { view: mod.viewOf(machines[0].id, false), still, drift: 0.3, floor: mod.FLOOR });
        viewer.setModel(room.model, 3.2);
        canvas.parentElement!
          .querySelectorAll<HTMLElement>("[data-spot]")
          .forEach((el) => viewer!.marker(el.dataset.spot!, el));
        stage.current = { viewer, room, mod };
        setRunning(!still);
        setState("ready");
      } catch (e) {
        console.error("3D equipment could not load", e);
        if (!dead) setState("failed");
      }
    })();
    return () => {
      dead = true;
      stage.current = null;
      viewer?.dispose();
    };
  }, [near, machines]);

  useEffect(() => {
    const s = stage.current;
    if (!s || state !== "ready") return;
    let old = false;
    setBusy(true);
    setMissing(false);
    s.room
      .show(id)
      .then(() => !old && s.viewer.look(s.mod.viewOf(id, false)))
      .catch((e) => {
        console.error("A machine could not load", e);
        if (!old) setMissing(true);
      })
      .finally(() => !old && setBusy(false));
    return () => {
      old = true;
    };
  }, [id, state]);

  // On a phone the choices sit in a strip: keep the chosen one in the middle.
  useEffect(() => {
    const strip = stripRef.current;
    centreIn(strip, strip?.querySelector<HTMLElement>("input:checked")?.parentElement);
  }, [id]);

  const step = (by: number) => {
    const i = machines.indexOf(machine) + by;
    choose(machines[(i + machines.length) % machines.length].id);
  };

  const pause = () => {
    stage.current?.room.setRunning(!running);
    setRunning(!running);
  };

  const turnOver = () => {
    const s = stage.current;
    if (!s) return;
    s.room.setOpen(!open);
    s.viewer.look(s.mod.viewOf(id, !open));
    setOpen(!open);
  };

  const shown = state === "ready" && !busy && !missing;
  return (
    <section ref={sectionRef} id="equipment" className="relative overflow-x-clip bg-slate-100">
      {machines.map((m) => (
        <span key={m.id} id={`equipment-${m.id}`} className="absolute top-0" />
      ))}
      <div
        className={`container-lm grid gap-x-10 py-10 lg:py-16 ${
          state === "failed" ? "max-w-3xl" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]"
        }`}
      >
        <div className="min-w-0">
          <SectionHeading title={content.title} />
          {state !== "failed" && <p className="mt-4 max-w-md text-charcoal/80">{content.intro}</p>}
          <div className="mt-5 flex items-center justify-between lg:hidden">
            <p aria-hidden="true" className="text-sm font-semibold text-charcoal">
              {machines.indexOf(machine) + 1} of {machines.length}
            </p>
            <div className="flex gap-2">
              {([[-1, "Previous machine", CaretLeft], [1, "Next machine", CaretRight]] as const).map(([by, label, Icon]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => step(by)}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white text-petrol shadow-card transition-colors hover:bg-petrol hover:text-white"
                >
                  <Icon size={18} weight="bold" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          <fieldset className="mt-3 min-w-0 lg:mt-6">
            <legend className="sr-only">Choose a machine</legend>
            <div
              ref={stripRef}
              className={`${STRIP} lg:grid-cols-2`}
            >
            {machines.map((m) => (
              <label
                key={m.id}
                className={`relative flex min-h-16 w-40 shrink-0 snap-center cursor-pointer items-center gap-2.5 rounded-lg border-2 bg-white p-2 text-sm font-semibold leading-tight text-charcoal transition-colors lg:w-auto has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-petrol ${
                  id === m.id ? "border-petrol" : "border-transparent hover:border-petrol/40"
                }`}
              >
                <input
                  type="radio"
                  name="machine"
                  value={m.id}
                  checked={id === m.id}
                  onChange={() => choose(m.id)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/images/gear/${m.id}.webp`} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0" />
                <span className="min-w-0 flex-1">{m.name}</span>
              </label>
            ))}
            </div>
          </fieldset>
        </div>

        <div
          className={`relative -mx-4 mt-4 h-[56svh] max-h-[560px] min-h-[360px] sm:mx-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-[calc(100svh-11rem)] lg:max-h-[700px] lg:min-h-[520px] ${
            state === "failed" ? "hidden" : ""
          }`}
        >
          <canvas
            ref={canvasRef}
            tabIndex={state === "ready" ? 0 : -1}
            role="img"
            aria-label={`3D model of ${machine.name.toLowerCase()}${
              open ? ", opened up" : ""
            }. Use the left and right arrow keys to turn it.`}
            className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-500 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] active:cursor-grabbing ${
              shown ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity ${shown ? "" : "opacity-0"}`}
          >
            {machines.flatMap((m) =>
              m.labels.map((l) => (
                <span
                  key={`${m.id}:${l.id}`}
                  data-spot={`${m.id}:${l.id}`}
                  data-far="true"
                  hidden={m.id !== id}
                  className="spot tag invisible absolute left-0 top-0"
                >
                  <span>{l.name}</span>
                </span>
              ))
            )}
          </div>
          {!shown && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-semibold text-charcoal/75">
              {missing ? "This 3D view could not load, but you can still ask about it." : "Loading 3D view"}
            </p>
          )}
          {shown && (
            <div
              className={`pointer-events-none absolute inset-x-4 flex min-h-11 items-center justify-between text-sm font-semibold text-charcoal/75 ${
                // Clear of the enquiry bar once something is in it.
                enquiry.items.length ? "bottom-0 lg:bottom-14" : "bottom-0"
              }`}
            >
              <span className="flex items-center gap-2">
                <ArrowsHorizontal size={20} aria-hidden="true" /> Drag to turn
              </span>
              <span className="pointer-events-auto flex gap-2">
              {!open && (
                <button
                  type="button"
                  aria-label={running ? "Pause the machine" : "Run the machine"}
                  onClick={pause}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white text-petrol shadow-card transition-colors hover:bg-petrol hover:text-white"
                >
                  {running ? <Pause size={18} weight="fill" aria-hidden="true" /> : <Play size={18} weight="fill" aria-hidden="true" />}
                </button>
              )}
              {machine.open && (
                <button
                  type="button"
                  onClick={turnOver}
                  className="pointer-events-auto min-h-11 rounded-full bg-petrol px-5 font-bold text-white transition-colors hover:bg-petrol-dark"
                >
                  {open ? "Close it again" : machine.open.button}
                </button>
              )}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6 self-start border-l-4 border-gold bg-white p-5">
          <div aria-live="polite" className="lg:min-h-[7.5rem]">
            <h3 className="font-display text-2xl font-bold leading-tight text-charcoal">{machine.name}</h3>
            <p className="mt-1.5 text-charcoal/85">{open && machine.open ? machine.open.body : machine.body}</p>
          </div>
          <EnquiryButton item={machine.name} className="mt-4" />
          <p className="mt-4 text-sm text-charcoal/75">{content.note}</p>
        </div>
      </div>
    </section>
  );
}
