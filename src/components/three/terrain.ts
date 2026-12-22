import * as THREE from "three";
import type { Model, View } from "./viewer";

// 50 km of the Copperbelt: satellite imagery over real terrain heights, with a
// sharper tile laid over Kitwe for when the camera flies in.
const SIZE = 10; // scene units across
const RELIEF = 0.28; // real height range, exaggerated
const TILE = 2.4;
const KITWE = { x: -0.068366, y: -0.685455 }; // tile centre, -1 to 1 across the map

const PLACES = {
  office: { x: -0.001, y: -0.655 },
  kitwe: { x: -0.077, y: -0.668 },
  mufulira: { x: 0.0684, y: 0.661 },
} as const;

const world = (p: { x: number; y: number }) => [(p.x * SIZE) / 2, (-p.y * SIZE) / 2] as const;

export const MAP_VIEWS: Record<"region" | "office", View> = {
  region: { yaw: 0.25, pitch: 0.82, target: [0, 0, 0.4], height: 8.6, width: 8 },
  office: { yaw: -0.35, pitch: 0.62, target: [world(PLACES.office)[0], 0.1, world(PLACES.office)[1]], height: 1.7, width: 1.5 },
};

function feather(round: boolean) {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const d = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const e = round ? (n / 2 - 2 - Math.hypot(x - n / 2, y - n / 2)) / 22 : Math.min(x, y, n - 1 - x, n - 1 - y) / 44;
      const s = THREE.MathUtils.smoothstep(e, 0, 1) * 255;
      d.data.set([s, s, s, 255], (y * n + x) * 4);
    }
  g.putImageData(d, 0, 0);
  return new THREE.CanvasTexture(c);
}

export async function createTerrain() {
  const loader = new THREE.TextureLoader();
  const picture = async (f: string) => {
    const t = await loader.loadAsync(`/map/${f}`);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const [base, sharp, heights] = await Promise.all([
    picture("copperbelt.webp"),
    picture("kitwe.webp"),
    new THREE.ImageLoader().loadAsync("/map/height.png"),
  ]);
  const { width: w, height: h } = heights;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(heights, 0, 0);
  const px = ctx.getImageData(0, 0, w, h).data;
  const sample = (x: number, y: number) =>
    px[(THREE.MathUtils.clamp(y, 0, h - 1) * w + THREE.MathUtils.clamp(x, 0, w - 1)) * 4] / 255;
  const heightAt = (x: number, z: number) => {
    const fx = (x / SIZE + 0.5) * w - 0.5;
    const fy = (z / SIZE + 0.5) * h - 0.5;
    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const { lerp } = THREE.MathUtils;
    return (
      lerp(
        lerp(sample(x0, y0), sample(x0 + 1, y0), fx - x0),
        lerp(sample(x0, y0 + 1), sample(x0 + 1, y0 + 1), fx - x0),
        fy - y0
      ) * RELIEF
    );
  };
  const patch = (cx: number, cz: number, size: number, seg: number, lift: number) => {
    const g = new THREE.PlaneGeometry(size, size, seg, seg).rotateX(-Math.PI / 2).translate(cx, 0, cz);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)) + lift);
    g.computeVertexNormals();
    return g;
  };

  const root = new THREE.Group();
  root.add(
    new THREE.Mesh(
      patch(0, 0, SIZE, 200, 0),
      new THREE.MeshStandardMaterial({ map: base, alphaMap: feather(true), transparent: true, roughness: 1 })
    )
  );
  const [kx, kz] = world(KITWE);
  const tile = new THREE.Mesh(
    patch(kx, kz, TILE, 90, 0.002),
    new THREE.MeshStandardMaterial({
      map: sharp, alphaMap: feather(false), transparent: true, depthWrite: false, roughness: 1,
      polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
    })
  );
  tile.renderOrder = 1;
  root.add(tile);

  const [ox, oz] = world(PLACES.office);
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1, 8),
    new THREE.MeshBasicMaterial({ color: 0xf2c200 })
  );
  beam.renderOrder = 2;
  root.add(beam);

  const spots = Object.entries(PLACES).map(([id, p]) => {
    const [x, z] = world(p);
    return { id, position: new THREE.Vector3(x, heightAt(x, z) + 0.02, z), always: true, on: true };
  });
  let near = false;
  let tall = 0.9;
  const ground = heightAt(ox, oz);
  const model: Model = {
    root,
    hotspots: spots,
    update(_, dt) {
      tall += ((near ? 0.26 : 0.9) - tall) * (1 - Math.exp(-3 * dt));
      beam.scale.y = tall;
      beam.position.set(ox, ground + tall / 2, oz);
      spots[0].position.y = ground + tall;
      spots[1].on = near;
      spots[2].on = !near;
    },
  };
  return { model, setNear: (v: boolean) => void (near = v) };
}
