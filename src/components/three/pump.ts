import * as THREE from "three";
import type { Machine, Spot } from "./machines";

const { smoothstep, lerp } = THREE.MathUtils;
const TAU = Math.PI * 2;

// A simplified slurry pump. The shaft runs along z, the suction side faces the
// visitor, and the casing splits in two like the real thing.

const R0 = 0.8; // volute radius at the tongue
const GROW = 0.35; // how much the spiral opens out
const START = 0.6; // angle where the spiral begins
const TOP = 1.45; // height of the discharge flange
const PIPE_X = 0.905; // centre line of the discharge pipe
const spiral = (a: number) => R0 + ((a - START) / (TAU - START)) * GROW;

/** Outline of the casing, `inset` metres inside the outer face. */
function voluteOutline(inset: number, top: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = START + (i / 72) * (TAU - START);
    const r = spiral(a) - inset;
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  pts.push(new THREE.Vector2(R0 + GROW - inset, top));
  pts.push(new THREE.Vector2(PIPE_X * 2 - (R0 + GROW) + inset, top));
  return pts;
}

export function createPump(): Machine {
  const root = new THREE.Group();
  const front = new THREE.Group();
  const back = new THREE.Group();
  const rotor = new THREE.Group();
  const seal = new THREE.Group();
  const bearing = new THREE.Group();
  const suction = new THREE.Group();
  const discharge = new THREE.Group();
  root.add(front, back, rotor, seal, bearing, suction, discharge);

  const mat = (color: number, roughness: number, metalness: number, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const paint = mat(0x14677c, 0.42, 0.25);
  const frontPaint = mat(0x14677c, 0.42, 0.25, { transparent: true });
  const liner = mat(0x2a3037, 0.75, 0.1, { side: THREE.DoubleSide });
  const steel = mat(0xc3cace, 0.3, 0.85);
  const iron = mat(0x8b9399, 0.42, 0.75, { side: THREE.DoubleSide });
  const gold = mat(0xf2c200, 0.4, 0.15);
  const dark = mat(0x23282e, 0.55, 0.3);
  const pipe = mat(0x3a4148, 0.5, 0.2, { transparent: true, side: THREE.DoubleSide });

  const add = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, z = 0, x = 0, y = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = m !== pipe;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  // Cylinders along z (the shaft) rather than three's default y.
  const barrel = (r1: number, r2: number, len: number, seg = 48) =>
    new THREE.CylinderGeometry(r1, r2, len, seg).rotateX(Math.PI / 2);
  const ring = (outer: number, inner: number, depth: number) => {
    const s = new THREE.Shape().absarc(0, 0, outer, 0, TAU, false);
    s.holes.push(new THREE.Path().absarc(0, 0, inner, 0, TAU, true));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -depth / 2);
  };
  const boltRing = (g: THREE.Group, n: number, r: number, z: number, size = 0.03, m: THREE.Material = steel) => {
    const geo = new THREE.CylinderGeometry(size, size, size * 1.4, 6).rotateX(Math.PI / 2);
    for (let i = 0; i < n; i++) add(g, geo, m, z, Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r);
  };

  // --- casing halves ---
  const bevel = { bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 };
  const wall = new THREE.Shape(voluteOutline(0, TOP));
  wall.holes.push(new THREE.Path(voluteOutline(0.12, TOP - 0.05).reverse()));
  const wallGeo = new THREE.ExtrudeGeometry(wall, { depth: 0.24, ...bevel });
  const plate = (hole: number) => {
    const s = new THREE.Shape(voluteOutline(0.0, TOP));
    s.holes.push(new THREE.Path().absarc(0, 0, hole, 0, TAU, true));
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, curveSegments: 40, ...bevel });
  };
  add(back, wallGeo, paint, -0.27);
  add(back, plate(0.13), paint, -0.36);
  add(back, new THREE.ShapeGeometry(new THREE.Shape(voluteOutline(0.12, TOP - 0.05))), liner, -0.262);
  add(front, wallGeo, frontPaint, 0.03);
  add(front, plate(0.33), frontPaint, 0.3);
  for (const [g, z, m] of [[back, -0.1, paint], [front, 0.1, frontPaint]] as const) {
    // Bolting lugs round the rim, matched on both halves.
    for (let i = 0; i < 9; i++) {
      const a = START + 0.35 + (i / 9) * (TAU - START - 0.4);
      const r = spiral(a) + 0.035;
      add(g, barrel(0.075, 0.075, 0.16, 20), m, z, Math.cos(a) * r, Math.sin(a) * r);
      add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.05, 6).rotateX(Math.PI / 2), steel, z * 2.05, Math.cos(a) * r, Math.sin(a) * r);
    }
  }

  // --- impeller ---
  add(rotor, barrel(0.64, 0.64, 0.05, 64), iron, -0.17);
  add(rotor, barrel(0.1, 0.19, 0.24), iron, -0.04);
  add(rotor, new THREE.SphereGeometry(0.1, 24, 16), iron, 0.08);
  const vane = new THREE.Shape();
  const arc = (r: number, w: number) => {
    const a = -1.25 * ((r - 0.14) / 0.49) + w / r;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  };
  const steps = Array.from({ length: 13 }, (_, i) => 0.14 + (i / 12) * 0.49);
  vane.setFromPoints([...steps.map((r) => arc(r, 0.024)), ...steps.slice().reverse().map((r) => arc(r, -0.024))]);
  const vaneGeo = new THREE.ExtrudeGeometry(vane, { depth: 0.27, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
  for (let i = 0; i < 5; i++) add(rotor, vaneGeo, iron, -0.15).rotation.z = (i / 5) * TAU;

  // --- shaft seal ---
  add(seal, ring(0.25, 0.09, 0.09), steel, -0.45);
  add(seal, ring(0.19, 0.09, 0.1), dark, -0.56);
  add(seal, new THREE.TorusGeometry(0.14, 0.028, 14, 48), gold, -0.63);
  boltRing(seal, 4, 0.215, -0.52, 0.022);

  // --- bearing housing, shaft and coupling ---
  add(bearing, barrel(0.075, 0.075, 1.75), steel, -1.15);
  add(bearing, barrel(0.31, 0.31, 0.85), gold, -1.3);
  for (const z of [-0.87, -1.73]) {
    add(bearing, ring(0.39, 0.1, 0.08), gold, z);
    boltRing(bearing, 8, 0.345, z + (z > -1 ? 0.06 : -0.06), 0.024);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.52;
    const rib = add(bearing, new THREE.BoxGeometry(0.1, 0.03, 0.8), gold, -1.3, Math.cos(a) * 0.33, Math.sin(a) * 0.33);
    rib.rotation.z = a;
  }
  add(bearing, new THREE.BoxGeometry(0.62, 0.9, 0.7), paint, -1.3, 0, -0.72);
  add(bearing, new THREE.BoxGeometry(1.15, 0.09, 1.05), paint, -1.3, 0, -1.19);
  add(bearing, ring(0.24, 0.07, 0.13), dark, -1.98);

  // --- pipework ---
  const tube = (r: number, len: number) => new THREE.CylinderGeometry(r, r, len, 48, 1, true);
  add(suction, ring(0.47, 0.27, 0.09), steel, 0.44);
  add(suction, ring(0.47, 0.27, 0.09), steel, 0.56);
  boltRing(suction, 8, 0.385, 0.62);
  add(suction, tube(0.28, 1.25).rotateX(Math.PI / 2), pipe, 1.2);
  add(suction, ring(0.4, 0.27, 0.08), steel, 1.84);

  const up = (geo: THREE.BufferGeometry) => geo.rotateX(Math.PI / 2);
  const flangeY = (y: number, r = 0.35) => add(discharge, up(ring(r, 0.18, 0.07)), steel, 0, PIPE_X, y);
  [TOP + 0.06, TOP + 0.15, 2.0, 2.09, 2.68, 2.77].forEach((y) => flangeY(y));
  add(discharge, tube(0.19, 0.5), pipe, 0, PIPE_X, 1.82);
  add(discharge, tube(0.19, 0.75), pipe, 0, PIPE_X, 3.14);
  // Wedge valve: body, bonnet, stem and handwheel, facing the visitor.
  add(discharge, new THREE.CylinderGeometry(0.27, 0.27, 0.56, 40), gold, 0, PIPE_X, 2.385);
  add(discharge, barrel(0.21, 0.27, 0.34), gold, 0.3, PIPE_X, 2.385);
  add(discharge, ring(0.27, 0.05, 0.07), steel, 0.5, PIPE_X, 2.385);
  add(discharge, barrel(0.035, 0.035, 0.5, 20), steel, 0.75, PIPE_X, 2.385);
  add(discharge, new THREE.TorusGeometry(0.25, 0.026, 14, 56), dark, 0.94, PIPE_X, 2.385);
  for (let i = 0; i < 3; i++) {
    const spoke = add(discharge, new THREE.CylinderGeometry(0.016, 0.016, 0.5, 10), dark, 0.94, PIPE_X, 2.385);
    spoke.rotation.z = (i / 3) * Math.PI;
  }

  // --- slurry ---
  const COUNT = 520;
  const rocks = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.03, 0),
    new THREE.MeshStandardMaterial({ roughness: 0.75, transparent: true }),
    COUNT
  );
  rocks.frustumCulled = false;
  const tones = [0xb5561f, 0x8f4a26, 0x3f9c86, 0xc98a4b, 0x6e4a35].map((c) => new THREE.Color(c));
  const grains = Array.from({ length: COUNT }, (_, i) => {
    rocks.setColorAt(i, tones[i % tones.length]);
    return { t: i / COUNT, a: Math.random() * TAU, r: Math.sqrt(Math.random()), z: Math.random() - 0.5, s: 0.55 + Math.random() * 0.9 };
  });
  root.add(rocks);
  const P = new THREE.Vector3();
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const E = new THREE.Euler();
  const S = new THREE.Vector3();
  /** Where a grain is, t from 0 (suction end) to 1 (out of the top). */
  const flow = (g: (typeof grains)[number], t: number) => {
    if (t < 0.28) {
      const k = t / 0.28;
      const r = g.r * 0.23;
      P.set(Math.cos(g.a + k * 2) * r, Math.sin(g.a + k * 2) * r, lerp(1.85, 0.1, k));
    } else if (t < 0.42) {
      const k = (t - 0.28) / 0.14;
      const r = lerp(0.2, 0.7, k);
      const a = g.a + k * 2.2;
      P.set(Math.cos(a) * r, Math.sin(a) * r, lerp(0.1, g.z * 0.3, k));
    } else if (t < 0.74) {
      const k = (t - 0.42) / 0.32;
      // Everyone joins the spiral where they were thrown out.
      const from = START + (((g.a + 2.2 - START) % TAU) + TAU) % TAU;
      const a = lerp(Math.min(from, TAU - 0.3), TAU, k);
      const r = lerp(0.7, Math.min(spiral(a) - 0.16, 0.7 + g.r * 0.3), smoothstep(k, 0, 0.4));
      P.set(Math.cos(a) * r, Math.sin(a) * r, g.z * 0.34);
      if (k > 0.8) P.x = lerp(P.x, PIPE_X + (g.r - 0.5) * 0.22, (k - 0.8) * 5);
    } else {
      const k = (t - 0.74) / 0.26;
      P.set(PIPE_X + (g.r - 0.5) * 0.24, k * 3.45, g.z * 0.24);
    }
  };

  const parts = new Map<string, THREE.Object3D>(
    Object.entries({ suction, front, rotor, back, seal, bearing, discharge })
  );
  const spots: Spot[] = [
    { id: "pipe", part: "suction", at: [0, 0.28, 1.3], when: "closed", always: true },
    { id: "valve", part: "discharge", at: [PIPE_X, 2.66, 0.3], when: "closed", always: true },
    { id: "front", part: "front", at: [-0.55, 0.62, 0.36], when: "open", always: true },
    { id: "impeller", part: "rotor", at: [0, -0.45, 0.1], when: "open", always: true },
    { id: "back", part: "back", at: [0.95, 1.4, -0.1], when: "open", always: true },
    { id: "seal", part: "seal", at: [0, 0.27, -0.5], when: "open", always: true },
    { id: "bearing", part: "bearing", at: [0.32, -0.55, -1.3], when: "open", always: true },
  ];

  return {
    group: root,
    parts,
    spots,
    update(time, dt, p) {
      // Running, the casing is see-through. It turns solid, then comes apart.
      const glass = 1 - smoothstep(p, 0, 0.4);
      const open = smoothstep(p, 0.35, 1);
      front.position.z = open * 1.15;
      suction.position.z = open * 1.2;
      rotor.position.z = open * 0.5;
      seal.position.z = open * -0.3;
      bearing.position.z = open * -0.75;
      frontPaint.opacity = lerp(1, 0.14, glass);
      frontPaint.depthWrite = glass < 0.5;
      pipe.opacity = lerp(1, 0.28, glass);
      pipe.depthWrite = glass < 0.5;
      const spin = dt * lerp(4.2, 0.5, Math.max(open, 0));
      rotor.rotation.z += spin;

      const stone = rocks.material as THREE.MeshStandardMaterial;
      stone.opacity = smoothstep(glass, 0, 0.5);
      rocks.visible = stone.opacity > 0.01;
      if (rocks.visible) {
        const go = time * 0.085;
        grains.forEach((g, i) => {
          flow(g, (g.t + go) % 1);
          E.set(g.a + time * 2, g.a * 2, 0);
          M.compose(P, Q.setFromEuler(E), S.setScalar(g.s));
          rocks.setMatrixAt(i, M);
        });
        rocks.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
