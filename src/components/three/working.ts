import * as THREE from "three";

// What each machine looks like while it is running. Everything is in metres,
// in the same space as the model. The slurry pump has its own in pump.ts.

const { smoothstep, lerp, clamp } = THREE.MathUtils;
const TAU = Math.PI * 2;

type Parts = Map<string, THREE.Object3D>;
/** `run` goes from 1 (closed and working) to 0 as the machine opens. */
export type Work = (time: number, dt: number, run: number) => void;
export type Setup = (group: THREE.Group, parts: Parts) => Work;

const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

const M = new THREE.Matrix4();
const P = new THREE.Vector3();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const S = new THREE.Vector3();

interface Grain {
  t: number;
  a: number;
  r: number;
  z: number;
  s: number;
}

/** Many small copies of one shape, placed again on every frame. */
function swarm(group: THREE.Group, geo: THREE.BufferGeometry, material: THREE.Material, count: number, tones: number[] = []) {
  const mesh = new THREE.InstancedMesh(geo, material, count);
  mesh.frustumCulled = false;
  tones.length && Array.from({ length: count }, (_, i) => mesh.setColorAt(i, new THREE.Color(tones[i % tones.length])));
  const grains: Grain[] = Array.from({ length: count }, (_, i) => ({
    t: (i + 0.5) / count,
    a: Math.random() * TAU,
    r: Math.sqrt(Math.random()),
    z: Math.random() - 0.5,
    s: 0.6 + Math.random() * 0.8,
  }));
  group.add(mesh);
  return {
    mesh,
    /** `put` sets P (and E for a turn) and returns the size. */
    place(put: (g: Grain, i: number) => number) {
      grains.forEach((g, i) => {
        E.set(0, 0, 0);
        const size = put(g, i);
        mesh.setMatrixAt(i, M.compose(P, Q.setFromEuler(E), S.setScalar(size)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Lets a part turn see-through without changing the parts that share its paint. */
function glass(part: THREE.Object3D | undefined, clear: number) {
  const mesh = part as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | undefined;
  if (!mesh?.isMesh) return () => {};
  const m = (mesh.material = mesh.material.clone());
  m.transparent = true;
  return (run: number) => {
    m.opacity = lerp(1, clear, run);
    m.depthWrite = run < 0.5;
  };
}

/** Hangs a part on its own axle, so that it can turn and still be moved. */
function axle(parts: Parts, name: string, at: [number, number, number]) {
  const part = parts.get(name)!;
  const pivot = new THREE.Group();
  pivot.position.set(...at);
  part.parent!.add(pivot);
  pivot.attach(part);
  pivot.userData.home = pivot.position.clone();
  parts.set(name, pivot);
  return pivot;
}

/** A point `k` of the way along a line of points. */
function along(line: THREE.Vector3[], k: number) {
  const f = clamp(k, 0, 0.9999) * (line.length - 1);
  const i = Math.floor(f);
  return P.copy(line[i]).lerp(line[i + 1], f - i);
}
const points = (...p: [number, number, number][]) => p.map((q) => new THREE.Vector3(...q));

const water = () =>
  new THREE.MeshStandardMaterial({ roughness: 0.25, transparent: true });
const WATER = [0x2f9fd0, 0x57bfe6, 0x1b7fb4, 0x8ad8f2];

const pump: Setup = (group, parts) => {
  const AXIS = 0.4636;
  const X = 0.42;
  const clearCase = glass(parts.get("casing"), 0.27);

  const iron = mat(0xc3a05a, { roughness: 0.35, metalness: 0.7, side: THREE.DoubleSide });
  const rotor = new THREE.Group();
  rotor.position.set(X, AXIS, 0);
  group.add(rotor);
  const part = (geo: THREE.BufferGeometry) => {
    const m = new THREE.Mesh(geo, iron);
    rotor.add(m);
    return m;
  };
  part(new THREE.CylinderGeometry(0.168, 0.168, 0.008, 56).rotateZ(Math.PI / 2)).position.x = -0.03;
  part(new THREE.CylinderGeometry(0.026, 0.045, 0.06, 32).rotateZ(-Math.PI / 2));
  const vane = new THREE.Shape();
  const arc = (r: number, w: number) => {
    const a = -1.2 * ((r - 0.035) / 0.13) + w / r;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  };
  const steps = Array.from({ length: 12 }, (_, i) => 0.035 + (i / 11) * 0.13);
  vane.setFromPoints([...steps.map((r) => arc(r, 0.004)), ...steps.slice().reverse().map((r) => arc(r, -0.004))]);
  // Drawn across z, then stood up so it sweeps round the shaft.
  const blade = new THREE.ExtrudeGeometry(vane, { depth: 0.05, bevelEnabled: false }).rotateY(Math.PI / 2);
  for (let i = 0; i < 6; i++) {
    const v = part(blade);
    v.position.x = -0.027;
    v.rotation.x = (i / 6) * TAU;
  }

  const clear = mat(0x9fb4bd, { roughness: 0.2, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 40, 1, true).rotateZ(Math.PI / 2), clear);
  inlet.position.set(0.765, AXIS, 0);
  const outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.2, 40, 1, true), clear);
  outlet.position.set(0.441, 0.95, 0);
  group.add(inlet, outlet);

  const drops = swarm(group, new THREE.IcosahedronGeometry(0.0095, 1), water(), 460, WATER);
  const wet = drops.mesh.material as THREE.MeshStandardMaterial;
  const rise = points([0.415, 0.48, -0.18], [0.423, 0.594, -0.145], [0.435, 0.678, -0.061], [0.441, 0.746, -0.008], [0.441, 0.86, 0], [0.441, 1.05, 0]);
  return (time, dt, run) => {
    clearCase(run);
    rotor.visible = run > 0.01;
    rotor.rotation.x += dt * 6 * run;
    clear.opacity = 0.28 * run;
    inlet.visible = outlet.visible = drops.mesh.visible = run > 0.01;
    wet.opacity = run;
    if (!drops.mesh.visible) return;
    drops.place((g) => {
      const t = (g.t + time * 0.14) % 1;
      if (t < 0.24) {
        const r = g.r * 0.075;
        P.set(lerp(0.865, X + 0.02, t / 0.24), AXIS + Math.cos(g.a) * r, Math.sin(g.a) * r);
      } else if (t < 0.68) {
        // Thrown outwards, then round the casing to where the outlet begins.
        const k = (t - 0.24) / 0.44;
        const a = lerp(1.5 * Math.PI - (g.a * 0.75 + 1.4), 1.5 * Math.PI, k);
        const r = lerp(g.r * 0.075, 0.18 + (g.r - 0.5) * 0.05, smoothstep(k, 0, 0.45));
        P.set(X + g.z * 0.07, AXIS + Math.cos(a) * r, Math.sin(a) * r);
      } else {
        const k = (t - 0.68) / 0.32;
        along(rise, k);
        const w = lerp(0.045, 0.06, k) * g.r;
        P.x += Math.cos(g.a) * w;
        P.z += Math.sin(g.a) * w;
      }
      return g.s * smoothstep(t, 0, 0.03) * (1 - smoothstep(t, 0.96, 1));
    });
  };
};

const compressor: Setup = (group, parts) => {
  const clearTank = glass(parts.get("tank"), 0.42);
  const wheel = axle(parts, "flywheel", [0.152, 0.692, -0.186]);

  // Pale marks that travel round with the belt.
  const [bx, by, br] = [0.152, 0.692, 0.152];
  const [sx, sy, sr] = [-0.232, 0.684, 0.061];
  const lean = Math.acos((br - sr) / Math.hypot(bx - sx, by - sy));
  const loop: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const a = lerp(Math.PI - lean, -Math.PI + lean, i / 40);
    loop.push(new THREE.Vector3(bx + br * Math.cos(a), by + br * Math.sin(a), 0));
  }
  for (let i = 0; i <= 14; i++) {
    const a = lerp(Math.PI + lean, Math.PI - lean, i / 14);
    loop.push(new THREE.Vector3(sx + sr * Math.cos(a), sy + sr * Math.sin(a), 0));
  }
  loop.push(loop[0].clone());
  const track = new THREE.CurvePath<THREE.Vector3>();
  loop.slice(1).forEach((p, i) => track.add(new THREE.LineCurve3(loop[i], p)));
  const length = track.getLength();
  const marks = swarm(group, new THREE.BoxGeometry(0.03, 0.006, 0.036), mat(0xffffff, { transparent: true }), 9);

  const air = swarm(
    group,
    new THREE.IcosahedronGeometry(0.0085, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.4, transparent: true, emissive: 0x2a7fa0, emissiveIntensity: 0.35 }),
    300,
    [0xbfeaf7, 0x7fd0ea, 0xe6f8fd]
  );
  const down = [-1, 1].map((s) =>
    points([0.152 + s * 0.189, 0.778, -0.012], [0.152 + s * 0.2, 0.714, -0.016], [0.152 + s * 0.19, 0.618, -0.022], [0.152 + s * 0.155, 0.545, -0.026], [0.152 + s * 0.15, 0.47, 0])
  );
  const shade = [marks, air].map((x) => x.mesh.material as THREE.MeshStandardMaterial);
  let round = 0;
  return (time, dt, run) => {
    clearTank(run);
    const speed = 0.75 * run;
    round = (round + (dt * speed) / length) % 1;
    wheel.rotation.z -= (dt * speed) / br;
    shade.forEach((m) => (m.opacity = run));
    marks.mesh.visible = air.mesh.visible = run > 0.01;
    if (!air.mesh.visible) return;
    marks.place((_, i) => {
      const k = (round + i / 9) % 1;
      track.getPointAt(k, P);
      const d = track.getTangentAt(k, S);
      E.z = Math.atan2(d.y, d.x);
      P.z = -0.186;
      return 1;
    });
    air.place((g, i) => {
      const t = (g.t + time * 0.075) % 1;
      const side = i % 2 ? 1 : -1;
      if (t < 0.12) {
        // Drawn in through the filter on each cylinder.
        const k = t / 0.12;
        const w = lerp(0.11, 0.02, k) * g.r;
        P.set(0.152 + side * 0.178 + Math.cos(g.a) * w, 0.81 + Math.sin(g.a) * w, lerp(0.3, 0.08, k));
        return g.s * smoothstep(k, 0, 0.3);
      }
      if (t < 0.24) {
        along(down[side > 0 ? 1 : 0], (t - 0.12) / 0.12);
        P.x += Math.cos(g.a) * 0.013;
        P.z += Math.sin(g.a) * 0.013;
        return g.s * 0.8;
      }
      // Packed into the tank, spreading out from where it came in.
      const k = smoothstep(t, 0.24, 0.5);
      const a = g.a + time * 0.5;
      const r = 0.165 * g.r * k;
      P.set(lerp(0.152 + side * 0.15, g.z * 1.02, k), lerp(0.47, 0.37 + Math.sin(a) * r, k), Math.cos(a) * r);
      return g.s * (1 - smoothstep(t, 0.93, 1));
    });
  };
};

/** Low, rough block of stone or soil with a flat top at `top`. */
function ground(w: number, d: number, top: number, color: number, sides: number) {
  const shape = new THREE.Shape();
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * TAU;
    const k = 0.9 + 0.1 * Math.sin(i * 12.9);
    const c = Math.cos(a);
    const s = Math.sin(a);
    // Between an oval and a box.
    const f = k / Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), 0.25);
    shape[i ? "lineTo" : "moveTo"]((c * f * w) / 2, (s * f * d) / 2);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: top - 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2).translate(0, 0.01, 0);
  const slab = new THREE.Mesh(geo, mat(color, { roughness: 0.95, flatShading: true }));
  slab.receiveShadow = slab.castShadow = true;
  return slab;
}

const jack: Setup = (group, parts) => {
  const TOP = 0.15;
  group.add(ground(0.74, 0.62, TOP, 0x97938b, 22));
  // Cracks running out from the point.
  const dark = mat(0x3b3936);
  for (let i = 0; i < 6; i++) {
    let a = i * 1.05 + 0.3;
    let x = 0;
    let z = 0;
    for (let j = 0; j < 4; j++) {
      const l = 0.055 + 0.02 * Math.sin(i * 5 + j * 3);
      const w = 0.011 * (1 - j * 0.23);
      const crack = new THREE.Mesh(new THREE.BoxGeometry(l * 1.12, 0.002, w), dark);
      crack.position.set(x + (Math.cos(a) * l) / 2, TOP + 0.001, z - (Math.sin(a) * l) / 2);
      crack.rotation.y = a;
      group.add(crack);
      x += Math.cos(a) * l;
      z -= Math.sin(a) * l;
      a += Math.sin(i * 7 + j * 4) * 0.7;
    }
  }
  const whole = parts.get("jack") as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  // The point is a separate rod below the tool holder: give it its own part.
  const { geometry: geo } = whole;
  const pos = geo.getAttribute("position");
  const idx = geo.index!;
  const point: number[] = [];
  const rest: number[] = [];
  for (let i = 0; i < idx.count; i += 3) {
    const tri = [0, 1, 2].map((j) => idx.getX(i + j));
    const y = tri.reduce((sum, v) => sum + pos.getY(v), 0) / 3;
    (y * whole.scale.y + whole.position.y < -0.7 ? point : rest).push(...tri);
  }
  geo.setIndex(rest);
  const chiselGeo = geo.clone().setIndex(point);
  const chisel = whole.clone();
  chisel.geometry = chiselGeo;
  whole.parent!.add(chisel);
  const home = whole.position.clone();

  const chips = swarm(group, new THREE.IcosahedronGeometry(0.012, 0), mat(0xffffff, { flatShading: true }), 44, [0x97938b, 0x7d7972, 0xb1ada4]);
  const dust = swarm(group, new THREE.IcosahedronGeometry(0.05, 2), mat(0xb8b2a6, { transparent: true, opacity: 0.13, depthWrite: false }), 16);
  return (time) => {
    const beat = Math.abs(Math.sin(time * 15));
    chisel.position.set(home.x, home.y + beat * 0.034, home.z);
    whole.position.set(home.x + Math.sin(time * 31) * 0.0015, home.y + (1 - beat) * 0.007, home.z);
    chips.place((g) => {
      const t = (g.t + time * 1.1) % 1;
      const far = 0.05 + 0.26 * g.r * t;
      P.set(Math.cos(g.a) * far, TOP + 0.008 + Math.max(0, (0.42 + g.z * 0.3) * t - 0.75 * t * t), Math.sin(g.a) * far);
      E.set(g.a + t * 9, g.a * 2, t * 6);
      return g.s * (1 - smoothstep(t, 0.8, 1));
    });
    dust.place((g) => {
      const t = (g.t + time * 0.35) % 1;
      P.set(Math.cos(g.a) * (0.04 + t * 0.2), TOP + 0.02 + t * 0.13, Math.sin(g.a) * (0.04 + t * 0.2));
      return (0.4 + t * 1.3) * Math.sin(t * Math.PI);
    });
  };
};

const tyre: Setup = (group, parts) => {
  const TOP = 0.045;
  const HALF = 0.68;
  group.add(ground(1.1, 1.55, TOP, 0x9a7656, 40));
  const wheel = axle(parts, "tyre", [0, 0.475, 0]);
  const edge = (z: number) => 1 - smoothstep(Math.abs(z), HALF - 0.12, HALF);
  const wrap = (z: number) => ((((z + HALF) % (2 * HALF)) + 2 * HALF) % (2 * HALF)) - HALF;
  const stones = swarm(group, new THREE.IcosahedronGeometry(0.02, 0), mat(0xffffff, { flatShading: true }), 66, [0x8a633e, 0xc09a6c, 0x7c7468, 0x9d958a]);
  stones.mesh.castShadow = true;
  const print = swarm(group, new THREE.BoxGeometry(0.075, 0.004, 0.045), mat(0x6f523a), 32);
  let gone = 0;
  return (_time, dt) => {
    const step = dt * 0.42;
    gone += step;
    wheel.rotation.x += step / 0.475;
    stones.place((g, i) => {
      const z = wrap(g.t * 2 * HALF * 7 - gone);
      const inPath = i % 3 === 0;
      P.set(inPath ? g.z * 0.3 : (g.z < 0 ? -1 : 1) * (0.23 + Math.abs(g.z) * 0.38), TOP + 0.004, z);
      E.set(g.a, g.a * 3, 0);
      // The tyre presses the stones in its path into the soil.
      return g.s * edge(z) * (inPath ? smoothstep(z, 0.02, 0.1) : 1);
    });
    print.place((_g, i) => {
      const z = -((((i >> 1) * 0.0933 + (i % 2) * 0.0466 + gone) % (16 * 0.0933)));
      P.set((i % 2 ? 1 : -1) * 0.085, TOP + 0.001, z);
      E.y = i % 2 ? 0.45 : -0.45;
      return z < -HALF ? 0 : edge(z) * smoothstep(-z, 0.02, 0.1);
    });
  };
};

/** A page of print, drawn once. */
function page() {
  const c = document.createElement("canvas");
  c.width = 420;
  c.height = 594;
  const g = c.getContext("2d")!;
  const bar = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  bar(0, 0, 420, 594, "#ffffff");
  bar(36, 36, 348, 60, "#0f4c5c");
  bar(36, 104, 120, 10, "#f2c200");
  for (let i = 0; i < 8; i++) bar(36, 146 + i * 20, i % 4 === 3 ? 210 : 348, 7, "#9aa3ab");
  [70, 120, 92, 150, 128].forEach((h, i) => bar(50 + i * 68, 500 - h, 44, h, i % 2 ? "#f2c200" : "#0f4c5c"));
  bar(36, 502, 348, 4, "#20262e");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const printer: Setup = (group) => {
  const LONG = 0.297;
  const OUT = 0.225; // the front face of the printer
  const ROWS = 24;
  const geo = new THREE.PlaneGeometry(0.21, LONG, 1, ROWS);
  const at = geo.getAttribute("position") as THREE.BufferAttribute;
  const sheet = new THREE.Mesh(geo, mat(0xffffff, { map: page(), side: THREE.DoubleSide, transparent: true, roughness: 0.9 }));
  sheet.castShadow = true;
  sheet.frustumCulled = false;
  group.add(sheet);
  return (time) => {
    const t = (time / 5.5 + 0.3) % 1;
    const lead = OUT + 0.27 * smoothstep(t, 0, 0.6);
    // Once printed it is lifted away, and the next page starts.
    const away = smoothstep(t, 0.78, 1);
    for (let row = 0; row <= ROWS; row++) {
      const z = lead - (row / ROWS) * LONG;
      const past = Math.max(0, z - OUT);
      for (let side = 0; side < 2; side++) at.setXYZ(row * 2 + side, -0.03 + (side ? 0.105 : -0.105), 0.193 - past * past * 0.9, z);
    }
    at.needsUpdate = true;
    geo.computeVertexNormals();
    sheet.position.set(0, away * 0.05, away * 0.13);
    sheet.material.opacity = 1 - away;
    sheet.castShadow = away < 0.4;
  };
};

export const WORK: Record<string, Setup> = {
  compressors: compressor,
  pumps: pump,
  "jack-hammers": jack,
  tyres: tyre,
  printers: printer,
};
