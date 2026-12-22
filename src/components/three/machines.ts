import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Hotspot, Model, View } from "./viewer";
import { createPump } from "./pump";
import { WORK } from "./working";

const { smoothstep, clamp } = THREE.MathUtils;
type Vec = [number, number, number];

/** A label on a machine. It follows `part` when the machine comes apart. */
export interface Spot {
  id: string;
  at: Vec;
  part?: string;
  /** Shown only while the machine is closed, or only while it is open. */
  when?: "closed" | "open";
  /** Stays on when it is round the back. */
  always?: boolean;
}

export interface Machine {
  group: THREE.Group;
  parts: Map<string, THREE.Object3D>;
  spots: Spot[];
  /** `open` runs from 0 (closed) to 1. */
  update?(time: number, dt: number, open: number): void;
}

interface Plan {
  file: string;
  /** Machines are drawn to a similar size, whatever they measure. */
  scale: number;
  /** Lifts a model whose own zero is not the floor. */
  up?: number;
  closed: View;
  open?: View;
  /** How far each part travels, in metres, and when it sets off. */
  moves?: Record<string, { by: Vec; from: number; to: number }>;
  spots: Spot[];
}

const view = (yaw: number, pitch: number, target: Vec, height: number, width: number): View => ({
  yaw, pitch, target, height, width,
});

// Everything below is in metres, measured from the floor under the machine.
const PLANS: Record<string, Plan> = {
  compressors: {
    file: "compressor",
    scale: 3,
    closed: view(0.5, 0.18, [0.03, 0.46, 0], 1.3, 1.5),
    open: view(2.55, 0.2, [0.03, 0.56, -0.12], 1.6, 1.75),
    moves: {
      guard: { by: [0, 0, -0.52], from: 0, to: 0.6 },
      belt: { by: [0, 0, -0.24], from: 0.2, to: 0.75 },
      head: { by: [0, 0.3, 0], from: 0.4, to: 1 },
      flywheel: { by: [0, 0.3, 0], from: 0.4, to: 1 },
    },
    spots: [
      { id: "tank", at: [-0.1, 0.4, 0.19], when: "closed" },
      { id: "gauge", at: [0.404, 0.68, 0.055], when: "closed" },
      { id: "head", at: [0.152, 0.93, 0], when: "closed", always: true },
      { id: "motor", at: [-0.232, 0.81, 0], always: true },
      { id: "guard", at: [-0.2, 0.88, -0.24], part: "guard", when: "open", always: true },
      { id: "belt", at: [0.12, 0.555, -0.19], part: "belt", when: "open", always: true },
      { id: "flywheel", at: [0.152, 0.83, -0.19], part: "head", when: "open", always: true },
    ],
  },
  pumps: {
    file: "pump",
    scale: 3,
    closed: view(0.62, 0.16, [0.1, 0.52, 0], 1.45, 1.8),
    open: view(0.35, 0.16, [0, 0.55, 0], 1.55, 1.95),
    moves: {
      guard: { by: [0, 0.4, 0], from: 0, to: 0.6 },
      motor: { by: [-0.2, 0.07, 0], from: 0.4, to: 1 },
      pump: { by: [0.2, 0.07, 0], from: 0.4, to: 1 },
      casing: { by: [0.2, 0.07, 0], from: 0.4, to: 1 },
    },
    spots: [
      { id: "motor", at: [-0.29, 0.765, 0], part: "motor", always: true },
      { id: "guard", at: [-0.01, 0.6, 0], part: "guard", always: true },
      { id: "outlet", at: [0.44, 0.85, 0], part: "pump", when: "closed", always: true },
      { id: "inlet", at: [0.66, 0.58, 0], part: "pump", when: "closed" },
      { id: "coupling", at: [-0.03, 0.55, 0], part: "motor", when: "open", always: true },
      { id: "casing", at: [0.42, 0.85, 0], part: "pump", when: "open", always: true },
      { id: "base", at: [0.05, 0.15, 0.28], when: "open", always: true },
    ],
  },
  "jack-hammers": {
    file: "jack",
    scale: 3.4,
    up: 1.095,
    closed: view(0.45, 0.16, [0, 0.58, 0], 1.45, 1.05),
    spots: [
      { id: "handles", at: [0.25, 0.03, 0], always: true },
      { id: "body", at: [0, -0.16, 0.09] },
      { id: "holder", at: [0, -0.56, 0.06], always: true },
      { id: "point", at: [0, -0.84, 0.02], always: true },
    ],
  },
  tyres: {
    file: "tyre",
    scale: 3.3,
    up: 0.033,
    closed: view(0.95, 0.16, [0, 0.47, 0], 1.4, 1.6),
    spots: [
      { id: "tread", at: [-0.06, 0.95, 0.06], always: true },
      { id: "sidewall", at: [0.16, 0.72, 0.24] },
      { id: "rim", at: [0.13, 0.31, 0.15] },
    ],
  },
  printers: {
    file: "printer",
    scale: 6,
    closed: view(0.5, 0.28, [0, 0.17, 0.06], 0.74, 0.86),
    spots: [
      { id: "lid", at: [0.1, 0.375, -0.12], always: true },
      { id: "screen", at: [-0.03, 0.325, 0.215] },
      { id: "output", at: [-0.12, 0.2, 0.224] },
      { id: "tray", at: [0.03, 0.04, 0.224] },
    ],
  },
};

const SLURRY = {
  up: 1.24,
  closed: view(0.62, 0.1, [0.35, 2.45, 0.2], 5.3, 4.2),
  open: view(1.02, 0.2, [0.1, 1.95, 0.1], 5, 6.7),
};

const scaled = (v: View, k: number): View => ({
  ...v,
  target: v.target.map((t) => t * k) as Vec,
  height: v.height * k,
  width: v.width * k,
});

/** Where the camera stands for a machine. */
export function viewOf(id: string, open: boolean): View {
  const p = PLANS[id];
  if (!p) return open ? SLURRY.open : SLURRY.closed;
  return scaled((open && p.open) || p.closed, p.scale);
}

export const FLOOR = 0;

/** Holds every machine that has been asked for and shows one at a time. */
export class Showroom {
  readonly model: Model;
  private root = new THREE.Group();
  private loader = new GLTFLoader();
  private machines = new Map<string, Promise<Machine>>();
  private now: Machine | null = null;
  private wanted = "";
  private want = 0;
  private clock = 0;
  private running: boolean;
  private open = 0;
  private arrive = 1;
  private v = new THREE.Vector3();

  constructor(private still: boolean) {
    this.running = !still;
    this.model = { root: this.root, hotspots: [], update: (_time, dt) => this.update(dt) };
  }

  async show(id: string) {
    this.wanted = id;
    let next: Machine | null = null;
    try {
      next = await this.load(id);
    } finally {
      // Someone may have picked another machine while this one was on its way.
      if (this.wanted === id) this.swap(id, next);
    }
  }

  setOpen(open: boolean) {
    this.want = open ? 1 : 0;
  }

  /** Machines work by themselves until the visitor pauses them. */
  setRunning(on: boolean) {
    this.running = on;
  }

  private swap(id: string, next: Machine | null) {
    if (this.now === next) return;
    if (this.now) this.now.group.visible = false;
    this.now = next;
    this.open = this.want = 0;
    this.arrive = this.still ? 1 : 0;
    this.model.hotspots = next
      ? next.spots.map((s): Hotspot => ({ id: `${id}:${s.id}`, position: new THREE.Vector3(), always: s.always, on: false }))
      : [];
    if (next) next.group.visible = true;
  }

  private load(id: string) {
    let m = this.machines.get(id);
    if (!m) {
      m = (PLANS[id] ? this.fromFile(id, PLANS[id]) : this.slurry()).then((x) => {
        x.group.visible = false;
        this.root.add(x.group);
        return x;
      });
      // A failed download can be tried again.
      m.catch(() => this.machines.delete(id));
      this.machines.set(id, m);
    }
    return m;
  }

  private async slurry(): Promise<Machine> {
    const pump = createPump();
    const group = new THREE.Group();
    pump.group.position.y = SLURRY.up;
    group.add(pump.group);
    return { ...pump, group, spots: pump.spots.map((s) => ({ ...s, at: [s.at[0], s.at[1] + SLURRY.up, s.at[2]] })) };
  }

  private async fromFile(id: string, plan: Plan): Promise<Machine> {
    const { scene } = await this.loader.loadAsync(`/models/equipment/${plan.file}.glb`);
    const group = new THREE.Group();
    const up = plan.up ?? 0;
    scene.position.y = up;
    group.scale.setScalar(plan.scale);
    group.add(scene);
    const parts = new Map<string, THREE.Object3D>();
    scene.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
      if (!m.isMesh) return;
      m.castShadow = m.receiveShadow = true;
      if (m.material.map) m.material.map.anisotropy = 8;
      parts.set(m.name, m);
      m.userData.home = m.position.clone();
    });
    const work = WORK[id]?.(group, parts);
    const moves = Object.entries(plan.moves ?? {});
    return {
      group,
      parts,
      spots: plan.spots.map((s) => ({ ...s, at: [s.at[0], s.at[1] + up, s.at[2]] })),
      update: (time, dt, open) => {
        work?.(time, dt, 1 - smoothstep(open, 0, 0.35));
        for (const [name, { by, from, to }] of moves) {
          const part = parts.get(name);
          part?.position.copy(part.userData.home).addScaledVector(this.v.fromArray(by), smoothstep(open, from, to));
        }
      },
    };
  }

  private update(dt: number) {
    const m = this.now;
    if (!m) return;
    const step = this.still ? 1 : dt / 1.5;
    this.open = clamp(this.open + clamp(this.want - this.open, -step, step), 0, 1);
    this.arrive = Math.min(1, this.arrive + dt / 0.45);
    // A new machine settles into place instead of blinking on.
    this.root.scale.setScalar(1 - 0.12 * (1 - this.arrive) ** 3);
    const passed = this.running ? dt : 0;
    this.clock += passed;
    m.update?.(this.clock, passed, this.open);
    this.model.hotspots.forEach((h, i) => {
      const s = m.spots[i];
      h.position.fromArray(s.at);
      const part = s.part && m.parts.get(s.part);
      if (part) h.position.add(part.position).sub(part.userData.home ?? ZERO);
      h.position.applyMatrix4(m.group.matrix);
      h.on = this.arrive === 1 && (s.when === "open" ? this.open > 0.85 : s.when === "closed" ? this.open < 0.05 : true);
    });
  }
}

const ZERO = new THREE.Vector3();
