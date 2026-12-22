import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Model, View } from "./viewer";
import { STAND, solve, type Joints, type Pose } from "./pose";
import { HOLDS, poseFor, toolMatrix } from "./tools";

export type Person = "male" | "female";

// The file for each item in content/models.json. "printing" has no file of its
// own: it is drawn on the back of the vest.
const FILES: Record<string, string> = {
  "hard-hats": "hard-hat",
  "mining-lights": "cap-lamp",
  goggles: "goggles",
  "ear-plugs": "ear-plugs",
  vests: "vest",
  overalls: "overalls",
  gloves: "gloves",
  boots: "safety-boots",
  "gum-boots": "gum-boots",
};

// Parts of the body that disappear under an item once it is on.
const COVERS: Record<string, string[]> = {
  "hard-hats": ["hair"],
  overalls: ["torso"],
  gloves: ["hands"],
  boots: ["feet"],
  "gum-boots": ["feet", "ankles"],
};

const at = (yaw: number, y: number, height: number, width: number, pitch = 0.05): View => ({
  yaw, pitch, target: [0, y, 0], height, width,
});

export const HOME_VIEW: View = at(0.35, 0.95, 2.14, 1.14);

/** The whole person, and all of whatever they are holding. */
export const wholeView = (tool: string | null) => (tool && HOLDS[tool]?.long ? HOLDS[tool].view : HOME_VIEW);

export const CREW_VIEWS: Record<string, View> = {
  "hard-hats": at(0.55, 1.6, 0.86, 0.66, 0.1),
  "mining-lights": at(0.4, 1.64, 0.76, 0.6, 0.06),
  goggles: at(0.4, 1.57, 0.74, 0.58, 0.02),
  "ear-plugs": at(0.85, 1.48, 0.8, 0.62, 0.02),
  vests: at(0.35, 1.12, 1.2, 1.06),
  printing: at(Math.PI - 0.14, 1.14, 1.1, 1.0),
  gloves: at(0.75, 0.92, 1.05, 1.06),
  boots: at(0.7, 0.24, 0.78, 0.76, 0.2),
  "gum-boots": at(0.7, 0.3, 0.92, 0.8, 0.16),
  ...Object.fromEntries(Object.entries(HOLDS).map(([id, h]) => [id, h.view])),
};

interface Piece {
  group: THREE.Group;
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[];
  /** 0 is off, 1 is fully on. */
  on: number;
}

// Worn on the head, so they move with it as one piece.
const ON_HEAD = new Set(["hard-hats", "mining-lights", "goggles", "ear-plugs"]);

interface Figure {
  root: THREE.Group;
  bones: Map<string, THREE.Bone>;
  rest: Map<string, THREE.Vector3>;
  parents: Map<string, string>;
  goal: Joints;
  body: Piece;
  gear: Map<string, Piece>;
  print?: ReturnType<typeof makePrint>;
  tools: Map<string, Piece>;
}

export class Crew {
  readonly model: Model;
  private root = new THREE.Group();
  private loader = new GLTFLoader();
  private figures = new Map<Person, Figure>();
  private files = new Map<string, Promise<Piece>>();
  private person: Person = "male";
  private worn = new Set<string>();
  private text = "Your logo";
  private pose: Pose = STAND;
  private tool: string | null = null;
  private breath = new THREE.Quaternion();

  constructor(private instant: boolean) {
    this.model = { root: this.root, hotspots: [], update: (time, dt) => this.update(time, dt) };
  }

  /** Shows one of the two people wearing the given items and holding a tool. */
  async show(person: Person, worn: string[], tool: string | null = null) {
    this.worn = new Set(worn);
    if (tool !== this.tool) {
      this.tool = tool;
      // Fetch it before the hands move, so they never close on nothing.
      if (tool) await this.load(toolUrl(tool)).catch(() => {});
      if (this.tool === tool) this.setPose(tool ? poseFor(HOLDS[tool]) : STAND);
    }
    const figure = await this.figure(person);
    if (tool) await this.give(figure, tool);
    const need = worn.filter((id) => FILES[id]);
    // Swap people only when the new one is dressed, so nobody flashes past.
    const loaded = await Promise.allSettled(need.map((id) => this.dress(person, figure, id)));
    const failed = loaded.find((r) => r.status === "rejected");
    if (failed) throw (failed as PromiseRejectedResult).reason;
  }

  setPerson(person: Person) {
    this.person = person;
    for (const [who, f] of this.figures) f.root.visible = who === person;
    this.figures.get(person)?.gear.forEach((p, id) => {
      p.on = this.worn.has(id) ? 1 : 0;
    });
    const f = this.figures.get(person);
    if (f && !f.root.userData.met) settle(f, 1);
    if (f) f.root.userData.met = true;
  }

  /** Moves into a pose, or straight there when `now` is set. */
  setPose(pose: Pose, now = this.instant) {
    this.pose = pose;
    for (const f of this.figures.values()) {
      f.goal = solve(f.rest, f.parents, pose);
      if (now) settle(f, 1);
    }
  }

  setPrint(text: string) {
    this.text = text;
    this.figures.forEach((f) => f.print?.write(text));
  }

  private async figure(person: Person) {
    const body = await this.load(crewUrl(person, "body"));
    let f = this.figures.get(person);
    if (!f) {
      const bones = new Map<string, THREE.Bone>();
      body.group.traverse((o) => (o as THREE.Bone).isBone && bones.set(o.name, o as THREE.Bone));
      const rest = new Map<string, THREE.Vector3>();
      const parents = new Map<string, string>();
      body.group.updateMatrixWorld(true);
      for (const [name, bone] of bones) {
        rest.set(name, bone.getWorldPosition(new THREE.Vector3()));
        if ((bone.parent as THREE.Bone).isBone) parents.set(name, bone.parent!.name);
      }
      f = { root: new THREE.Group(), body, gear: new Map(), tools: new Map(), bones, rest, parents, goal: solve(rest, parents, this.pose) };
      settle(f, 1);
      f.root.visible = person === this.person;
      f.root.add(body.group);
      this.root.add(f.root);
      this.figures.set(person, f);
    }
    return f;
  }

  private async dress(person: Person, f: Figure, id: string) {
    const piece = await this.load(crewUrl(person, FILES[id]));
    if (f.gear.has(id)) return;
    f.gear.set(id, piece);
    if (ON_HEAD.has(id)) {
      const holder = new THREE.Group();
      holder.position.copy(f.rest.get("head")!).negate();
      holder.add(piece.group);
      f.bones.get("head")!.add(holder);
      return;
    }
    // Every file carries the same skeleton: follow the body's and drop the copy.
    const spare = piece.group.getObjectByName("hips");
    for (const m of piece.meshes as unknown as THREE.SkinnedMesh[]) {
      const own = m.skeleton;
      m.bind(new THREE.Skeleton(own.bones.map((b) => f.bones.get(b.name)!), own.boneInverses), m.bindMatrix);
    }
    spare?.removeFromParent();
    f.root.add(piece.group);
    if (id === "vests") {
      f.print = makePrint(piece.meshes[0]);
      f.print.write(this.text);
      f.print.mesh.position.copy(f.rest.get("chest")!).negate();
      f.bones.get("chest")!.add(f.print.mesh);
    }
  }

  /** Puts a tool in the right hand, or a machine on the floor. */
  private async give(f: Figure, id: string) {
    const from = await this.load(toolUrl(id));
    if (f.tools.has(id)) return;
    // Each person gets a copy: the hands are not quite the same size.
    const group = from.group.clone();
    const meshes: Piece["meshes"] = [];
    group.traverse((o) => {
      const m = o as Piece["meshes"][number];
      if (!m.isMesh) return;
      m.material = m.material.clone();
      meshes.push(m);
    });
    const hold = HOLDS[id];
    const hand = solve(f.rest, f.parents, poseFor(hold)).hand;
    group.applyMatrix4(hold.ground ? toolMatrix(hold) : hand.invert().multiply(toolMatrix(hold)));
    group.visible = false;
    f.tools.set(id, { group, meshes, on: 0 });
    (hold.ground ? f.root : f.bones.get("hand_r")!).add(group);
  }

  private load(url: string) {
    let p = this.files.get(url);
    if (!p) {
      p = this.loader.loadAsync(url).then(({ scene }) => {
        const meshes: Piece["meshes"] = [];
        scene.traverse((o) => {
          const m = o as Piece["meshes"][number];
          if (!m.isMesh) return;
          const lens = m.material.name === "lens";
          m.castShadow = !lens;
          m.receiveShadow = !lens;
          m.userData.opacity = m.material.opacity;
          m.userData.clear = m.material.transparent;
          if (m.material.map) m.material.map.anisotropy = 8;
          // Morphing changes the outline, so let the whole figure draw.
          m.frustumCulled = false;
          meshes.push(m);
        });
        return { group: scene, meshes, on: 0 };
      });
      // A failed download can be tried again.
      p.catch(() => this.files.delete(url));
      this.files.set(url, p);
    }
    return p;
  }

  private update(time: number, dt: number) {
    const f = this.figures.get(this.person);
    if (!f) return;
    settle(f, this.instant ? 1 : 1 - Math.exp(-7 * dt));
    if (!this.instant) {
      // A slow breath, so the person never looks frozen.
      const b = Math.sin(time * 1.5);
      f.bones.get("chest")!.quaternion.multiply(this.breath.setFromAxisAngle(SIDE, b * -0.0035));
      f.bones.get("neck")!.quaternion.multiply(this.breath.setFromAxisAngle(SIDE, b * 0.003));
    }
    const step = this.instant ? 1 : dt / 0.38;
    const hidden = new Set<string>();
    for (const [id, p] of f.gear) {
      const want = this.worn.has(id);
      p.on = THREE.MathUtils.clamp(p.on + (want ? step : -step * 1.6), 0, 1);
      const ease = 1 - (1 - p.on) ** 3;
      p.group.visible = p.on > 0;
      p.group.position.y = id === "hard-hats" || id === "mining-lights" ? (1 - ease) * 0.16 : 0;
      for (const m of p.meshes) {
        m.material.transparent = m.userData.clear || p.on < 1;
        m.material.opacity = m.userData.opacity * ease;
      }
      if (p.on === 1) COVERS[id]?.forEach((part) => hidden.add(part));
    }
    for (const [id, p] of f.tools) {
      const want = id === this.tool;
      p.on = THREE.MathUtils.clamp(p.on + (want ? step : -step * 2.4), 0, 1);
      p.group.visible = p.on > 0;
      for (const m of p.meshes) {
        m.material.transparent = p.on < 1;
        m.material.opacity = p.on;
      }
    }
    for (const m of f.body.meshes) m.visible = !hidden.has(m.name.replace(/_\d+$/, ""));

    // Trouser legs tuck into the gum boots.
    const tuck = f.gear.get("gum-boots")?.on ?? 0;
    const legs = [...f.body.meshes, ...(f.gear.get("overalls")?.meshes ?? [])];
    for (const m of legs) if (m.morphTargetInfluences) m.morphTargetInfluences[0] = tuck;

    if (f.print) f.print.mesh.visible = this.worn.has("printing") && f.gear.get("vests")?.on === 1;
  }
}

const crewUrl = (person: Person, file: string) => `/models/crew/${person}/${file}.glb`;
const toolUrl = (id: string) => `/models/equipment/${HOLDS[id].file}.glb`;

const SIDE = new THREE.Vector3(1, 0, 0);

/** Moves the joints part of the way to where they should be. */
function settle(f: Figure, share: number) {
  for (const [name, q] of f.goal.turns) f.bones.get(name)!.quaternion.slerp(q, share);
  f.bones.get("hips")!.position.lerp(f.goal.hips, share);
}

/** A printed name that follows the curve of the vest's back. */
function makePrint(worn: THREE.Mesh) {
  // Measured on the vest as it was made, before any pose bends it.
  const vest = new THREE.Mesh(worn.geometry, worn.material);
  vest.applyMatrix4(worn.matrix);
  vest.updateMatrixWorld();
  const g = new THREE.PlaneGeometry(0.21, 0.12, 20, 10);
  const p = g.attributes.position as THREE.BufferAttribute;
  const ray = new THREE.Raycaster();
  const from = new THREE.Vector3();
  const dir = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < p.count; i++) {
    const x = -p.getX(i); // seen from behind
    const y = p.getY(i) + 1.19;
    ray.set(from.set(x, y, -1), dir);
    p.setXYZ(i, x, y, (ray.intersectObject(vest, false)[0]?.point.z ?? -0.19) - 0.003);
  }
  g.computeVertexNormals();
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 585;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })
  );

  const write = (text: string) => {
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "sans-serif";
    const words = text.trim().toUpperCase().split(/\s+/).filter(Boolean);
    // Up to three lines, split as evenly as the words allow.
    const lines: string[] = [];
    const per = Math.ceil(words.join(" ").length / Math.min(3, words.length || 1)) + 1;
    for (const w of words) {
      const last = lines[lines.length - 1];
      if (last !== undefined && (last.length + w.length + 1 <= per || lines.length === 3)) lines[lines.length - 1] = `${last} ${w}`;
      else lines.push(w);
    }
    let size = Math.min(300, (canvas.height * 0.86) / Math.max(1, lines.length) / 1.08);
    ctx.font = `700 ${size}px ${family}`;
    const widest = Math.max(1, ...lines.map((l) => ctx.measureText(l).width));
    size *= Math.min(1, (canvas.width * 0.94) / widest);
    ctx.font = `700 ${size}px ${family}`;
    ctx.fillStyle = "#1c2027";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    lines.forEach((l, i) =>
      ctx.fillText(l, canvas.width / 2, canvas.height / 2 + (i - (lines.length - 1) / 2) * size * 1.08)
    );
    map.needsUpdate = true;
  };
  return { mesh, write };
}
