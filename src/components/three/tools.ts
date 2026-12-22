import * as THREE from "three";
import type { Grasp, Pose, Vec } from "./pose";
import type { View } from "./viewer";

// How each tool is held. A tool is placed in the room first and the hands then
// reach for it, so one description fits both people.
//
// A tool file has its main handle at the origin: +Z is the working end, +Y is
// up and +X is the tool's left. Machines that stand on the floor have the floor
// at zero instead. Metres.

export interface Hold {
  file: string;
  /** Where the main handle is, and how the tool is turned (degrees, X Y Z). */
  at: Vec;
  turn: Vec;
  /** Hands, in the tool's own directions. */
  right: Grasp;
  left?: Grasp;
  body?: Omit<Pose, "right" | "left">;
  view: View;
  /** Too long to fit the usual view of the whole person. */
  long?: boolean;
  /** Stands on the floor beside the person instead of moving with the hand. */
  ground?: boolean;
}

const view = (yaw: number, y: number, height: number, width: number, pitch = 0.05): View => ({
  yaw, pitch, target: [0, y, 0], height, width,
});

// The fist closed round an upright handle, and round one that runs forwards.
const upright: Grasp = { hold: [0, 0, 0], fingers: [0, 0, 1], palm: [1, 0, 0], grip: 0.85, elbow: [-0.4, -0.5, -1] };
const along: Grasp = { hold: [0, 0, 0], fingers: [0, -0.84, 0.54], palm: [1, 0, 0], grip: 0.8, elbow: [-0.35, -0.2, -1] };

export const HOLDS: Record<string, Hold> = {
  torches: {
    file: "torch",
    at: [-0.33, 0.86, 0.2],
    turn: [-10, 14, 0],
    right: along,
    body: { turn: 0.04 },
    view: view(0.6, 1.05, 1.25, 1.15),
  },
  hammers: {
    file: "hammer",
    at: [-0.33, 1.02, 0.34],
    turn: [-6, 20, 8],
    right: upright,
    body: { turn: 0.05 },
    view: view(0.45, 1.12, 1.3, 1.15),
  },
  grinders: {
    file: "grinder",
    at: [-0.2, 0.86, 0.15],
    turn: [0, 24, 0],
    right: along,
    left: { hold: [0.12, 0.004, 0.191], fingers: [0, -0.2, 1], palm: [0, -1, -0.2], grip: 0.85, elbow: [1, -0.6, -0.3] },
    body: { lean: 0.06, nod: 0.14, rightFoot: [0, 0, -0.08], leftFoot: [0.02, 0, 0.08], hips: [0, -0.012, 0] },
    view: view(0.5, 1.08, 1.25, 1.1, 0.12),
  },
  "impact-wrenches": {
    file: "wrench",
    at: [-0.3, 1.02, 0.34],
    turn: [0, 14, 0],
    right: upright,
    body: { turn: 0.05 },
    view: view(0.6, 1.1, 1.25, 1.15),
  },
  drills: {
    file: "drill",
    at: [-0.3, 1.02, 0.34],
    turn: [0, 14, 0],
    right: upright,
    body: { turn: 0.05 },
    view: view(0.6, 1.1, 1.25, 1.15),
  },
  "welding-torches": {
    file: "welder",
    at: [-0.31, 0.87, 0.22],
    turn: [-6, 18, 0],
    right: along,
    body: { turn: 0.05, nod: 0.1 },
    view: view(0.6, 1.05, 1.25, 1.15),
  },
  pipes: {
    file: "pipe",
    at: [-0.235, 1.4, 0.06],
    turn: [-3, 4, 0],
    right: { hold: [-0.008, -0.042, 0.27], fingers: [1, -0.2, 0.45], palm: [0.2, 1, 0], grip: 0.5, elbow: [-0.8, -1, 0.1] },
    body: { turn: -0.03 },
    view: { yaw: 0.75, pitch: 0.08, target: [-0.1, 1.05, 0.05], height: 2.05, width: 1.75 },
    long: true,
  },
  laptops: {
    file: "laptop",
    at: [0, 1.0, 0.36],
    turn: [-6, 0, 0],
    right: { hold: [-0.09, 0.068, -0.03], fingers: [0.25, -0.1, 1], palm: [0, -1, 0], grip: 0.2, elbow: [-0.7, -1, -0.4] },
    left: { hold: [0.1, 0.002, -0.01], fingers: [-0.45, -0.18, 1], palm: [0, 1, 0.18], grip: 0, elbow: [0.6, -1, -0.4] },
    body: { nod: 0.2 },
    view: { yaw: 1.05, pitch: 0.16, target: [0, 1.1, 0.12], height: 1.25, width: 1.05 },
  },
  wheelbarrows: {
    file: "barrow",
    at: [-0.277, 0.78, 0.16],
    turn: [9.8, 0, 0],
    right: { hold: [0, 0, 0], fingers: [0, -0.94, 0.34], palm: [1, 0, 0], grip: 0.85, elbow: [-0.3, 0, -1] },
    left: { hold: [0.554, 0, 0], fingers: [0, -0.94, 0.34], palm: [-1, 0, 0], grip: 0.85, elbow: [0.3, 0, -1] },
    body: { lean: 0.12, rightFoot: [0, 0, -0.16], leftFoot: [0, 0, 0.12], hips: [0, -0.03, 0] },
    view: { yaw: 0.75, pitch: 0.16, target: [0, 0.82, 0.55], height: 2.1, width: 2.0 },
    long: true,
  },
  "jack-hammers": {
    file: "jack",
    at: [0, 0.965, 0.36],
    turn: [0, 0, 0],
    right: { hold: [-0.255, 0, 0], fingers: [0, -0.3, 1], palm: [0, -1, -0.3], grip: 0.85, elbow: [-1, 0.1, -0.5] },
    left: { hold: [0.255, 0, 0], fingers: [0, -0.3, 1], palm: [0, -1, -0.3], grip: 0.85, elbow: [1, 0.1, -0.5] },
    body: { lean: 0.12, nod: 0.18, rightFoot: [-0.05, 0, -0.06], leftFoot: [0.05, 0, 0.04], hips: [0, -0.02, -0.03] },
    view: { yaw: 0.6, pitch: 0.06, target: [0, 0.92, 0.12], height: 2.05, width: 1.25 },
  },
  pumps: {
    file: "pump",
    ground: true,
    at: [-0.6, 0, 0.5],
    turn: [0, 90, 0],
    right: { hold: [0.44, 0.86, 0.02], fingers: [-0.9, -0.25, -0.45], palm: [0.25, -1, -0], grip: 0.15, elbow: [-0.6, 0.2, -1] },
    body: { turn: -0.08 },
    view: { yaw: 0.65, pitch: 0.16, target: [-0.3, 0.86, 0.35], height: 2.15, width: 2.0 },
    long: true,
  },
  compressors: {
    file: "compressor",
    ground: true,
    at: [0, 0, 0.9],
    turn: [0, 90, 0],
    right: { hold: [0.658, 0.818, -0.1], fingers: [-1, -0.3, 0], palm: [0.3, -1, -0], grip: 0.85, elbow: [-1, 0.1, -0.5] },
    left: { hold: [0.658, 0.818, 0.1], fingers: [-1, -0.3, 0], palm: [0.3, -1, -0], grip: 0.85, elbow: [1, 0.1, -0.5] },
    body: { lean: 0.06, nod: 0.1, rightFoot: [0, 0, -0.1], leftFoot: [0, 0, 0.04] },
    view: { yaw: 0.85, pitch: 0.16, target: [0, 0.86, 0.55], height: 2.15, width: 2.0 },
    long: true,
  },
  tyres: {
    file: "tyre",
    ground: true,
    at: [-0.62, 0, 0.1],
    turn: [0, -50, 0],
    right: { hold: [0, 0.965, 0.05], fingers: [0.227, -0.2, 0.974], palm: [-0.153, -1, -0.129], grip: 0.15, elbow: [-0.6, 0.2, -1] },
    body: { turn: -0.06 },
    view: { yaw: 0.35, pitch: 0.08, target: [-0.3, 0.92, 0], height: 2.1, width: 1.7 },
    long: true,
  },
  printers: {
    file: "printer",
    at: [0, 0.86, 0.42],
    turn: [0, 0, 0],
    right: { hold: [-0.19, -0.056, -0.05], fingers: [0.35, -0.22, 1], palm: [0, 1, 0.22], grip: 0.1, elbow: [-0.7, -0.6, -1] },
    left: { hold: [0.19, -0.056, -0.05], fingers: [-0.35, -0.22, 1], palm: [0, 1, 0.22], grip: 0.1, elbow: [0.7, -0.6, -1] },
    body: { lean: -0.04 },
    view: { yaw: 0.6, pitch: 0.12, target: [0, 1.08, 0.15], height: 1.45, width: 1.2 },
  },
};

export function toolMatrix(h: Hold) {
  const [x, y, z] = h.turn.map(THREE.MathUtils.degToRad);
  const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
  return new THREE.Matrix4().compose(new THREE.Vector3(...h.at), turn, new THREE.Vector3(1, 1, 1));
}

/** The pose that puts the hands on the tool. */
export function poseFor(h: Hold): Pose {
  const m = toolMatrix(h);
  const place = (g: Grasp): Grasp => ({
    ...g,
    hold: new THREE.Vector3(...g.hold).applyMatrix4(m).toArray(),
    fingers: new THREE.Vector3(...g.fingers).transformDirection(m).toArray(),
    palm: new THREE.Vector3(...g.palm).transformDirection(m).toArray(),
  });
  return { ...h.body, right: place(h.right), left: h.left && place(h.left) };
}
