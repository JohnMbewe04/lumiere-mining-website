import * as THREE from "three";

// Poses for the two people in the dressing room. A pose says where the wrists
// go and how tightly the fingers close; the joints are worked out from each
// person's own proportions, so one pose fits both.
//
// Metres, with the floor at 0 and the person facing +Z. Their right hand is on
// the -X side. Both people are 1.75 m tall.

export type Vec = [number, number, number];

interface Hand {
  /** Which way the fingers point when open. */
  fingers: Vec;
  /** Which way the palm faces. */
  palm: Vec;
  /** 0 is relaxed, 1 is a fist. */
  grip: number;
  /** Which way the elbow points. */
  elbow: Vec;
}

/** A hand placed by its wrist. */
export interface HandPose extends Hand {
  wrist: Vec;
}

/** A hand placed by the middle of what it closes round. */
export interface Grasp extends Hand {
  hold: Vec;
}

export interface Pose {
  right?: HandPose | Grasp;
  left?: HandPose | Grasp;
  /** Moves the hips; the feet stay on the ground. */
  hips?: Vec;
  /** Bends the back forwards, in radians. */
  lean?: number;
  /** Turns the chest to their left, in radians. */
  turn?: number;
  /** Tips the head down, in radians. */
  nod?: number;
  /** Moves each foot from where it stands. */
  rightFoot?: Vec;
  leftFoot?: Vec;
}

export const FINGERS = ["thumb", "index", "middle", "ring", "little"];
const CURL = [1.15, 1.45, 0.8];
const THUMB = [0.35, 0.55, 0.7];
/** From the knuckles to the middle of a closed fist, in metres. */
const IN_FIST = 0.034;

export interface Joints {
  hips: THREE.Vector3;
  turns: Map<string, THREE.Quaternion>;
  /** Where the right hand ends up, for whatever it is holding. */
  hand: THREE.Matrix4;
}

const v = (a: Vec) => new THREE.Vector3(...a);

/** The turn that carries one pair of directions onto another. */
function align(a: THREE.Vector3, up: THREE.Vector3, b: THREE.Vector3, up2: THREE.Vector3) {
  const frame = (x: THREE.Vector3, u: THREE.Vector3) => {
    const e = x.clone().normalize();
    const n = u.clone().addScaledVector(e, -u.dot(e)).normalize();
    return new THREE.Matrix4().makeBasis(e, n, e.clone().cross(n));
  };
  const from = frame(a, up).transpose();
  return new THREE.Quaternion().setFromRotationMatrix(frame(b, up2).multiply(from));
}

/** Every joint rests unturned, so a joint's rest position is all that is needed. */
export function solve(rest: Map<string, THREE.Vector3>, parents: Map<string, string>, pose: Pose): Joints {
  const at = (n: string) => rest.get(n)!;
  const world = new Map<string, THREE.Quaternion>();
  const place = new Map<string, THREE.Vector3>();
  const turns = new Map<string, THREE.Quaternion>();

  const put = (n: string, q: THREE.Quaternion) => {
    const p = parents.get(n);
    world.set(n, q);
    turns.set(n, p ? world.get(p)!.clone().invert().multiply(q) : q.clone());
    place.set(n, p ? where(n) : at(n).clone().add(v(pose.hips ?? [0, 0, 0])));
  };
  const where = (n: string) => {
    const p = parents.get(n)!;
    return at(n).clone().sub(at(p)).applyQuaternion(world.get(p)!).add(place.get(p)!);
  };
  const euler = (x: number, y: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, "YXZ"));

  const lean = pose.lean ?? 0;
  const turn = pose.turn ?? 0;
  put("hips", euler(lean * 0.25, turn * 0.15));
  put("spine", euler(lean * 0.6, turn * 0.5));
  put("chest", euler(lean, turn));
  put("neck", euler(lean * 0.6 + (pose.nod ?? 0) * 0.4, turn * 0.5));
  put("head", euler(lean * 0.2 + (pose.nod ?? 0), turn * 0.2));

  // Two bones reaching for a point, bending towards `pole`.
  const reach = (a: string, b: string, c: string, goal: THREE.Vector3, pole: THREE.Vector3) => {
    const start = where(a);
    const u = at(b).clone().sub(at(a));
    const f = at(c).clone().sub(at(b));
    const la = u.length();
    const lb = f.length();
    const line = goal.clone().sub(start);
    const d = THREE.MathUtils.clamp(line.length(), Math.abs(la - lb) + 0.01, (la + lb) * 0.9995);
    line.normalize();
    const side = pole.clone().addScaledVector(line, -pole.dot(line)).normalize();
    const cos = THREE.MathUtils.clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1);
    const mid = line.clone().multiplyScalar(la * cos).addScaledVector(side, la * Math.sqrt(1 - cos * cos));
    const end = line.clone().multiplyScalar(d);
    // The hinge of the bend keeps the elbow or knee from rolling.
    const hinge0 = u.clone().cross(f).normalize();
    const hinge = line.clone().cross(side).normalize().negate();
    put(a, align(u, hinge0, mid, hinge));
    put(b, align(f, hinge0, end.clone().sub(mid), hinge));
  };

  for (const s of ["r", "l"] as const) {
    const right = s === "r";
    const foot = at(`foot_${s}`).clone().add(v((right ? pose.rightFoot : pose.leftFoot) ?? [0, 0, 0]));
    if (pose.hips || pose.lean || pose.turn || pose.rightFoot || pose.leftFoot) {
      const knee = at(`shin_${s}`).clone().sub(at(`thigh_${s}`).clone().lerp(at(`foot_${s}`), 0.5)).setY(0);
      reach(`thigh_${s}`, `shin_${s}`, `foot_${s}`, foot, knee.normalize().add(new THREE.Vector3(0, 0, 0.6)));
    } else {
      put(`thigh_${s}`, new THREE.Quaternion());
      put(`shin_${s}`, new THREE.Quaternion());
    }
    put(`foot_${s}`, new THREE.Quaternion());

    const chest = world.get("chest")!;
    const hand = right ? pose.right : pose.left;
    const inward = new THREE.Vector3(right ? 1 : -1, 0, 0);
    const wrist = at(`hand_${s}`);
    const fingers0 = at(`middle1_${s}`).clone().add(at(`ring1_${s}`)).multiplyScalar(0.5).sub(wrist).normalize();
    const palm0 = at(`index1_${s}`).clone().sub(wrist).cross(at(`little1_${s}`).clone().sub(wrist)).normalize();
    if (palm0.dot(inward) < 0) palm0.negate();

    if (hand) {
      const q = align(fingers0, palm0, v(hand.fingers), v(hand.palm));
      let goal: THREE.Vector3;
      if ("hold" in hand) {
        const middle = at(`index1_${s}`).clone().add(at(`little1_${s}`)).multiplyScalar(0.5);
        const inFist = middle.sub(wrist).addScaledVector(palm0, IN_FIST);
        goal = v(hand.hold).sub(inFist.applyQuaternion(q));
      } else goal = v(hand.wrist);
      // The collarbone follows an arm that reaches up, forwards or across.
      const lift = goal.clone().sub(at(`arm_${s}`)).normalize();
      const rest0 = wrist.clone().sub(at(`arm_${s}`)).normalize();
      const shrug = new THREE.Quaternion().setFromUnitVectors(rest0, lift);
      put(`clavicle_${s}`, chest.clone().multiply(new THREE.Quaternion().slerp(shrug, 0.12)));
      reach(`arm_${s}`, `fore_${s}`, `hand_${s}`, goal, v(hand.elbow));
      const fore = world.get(`fore_${s}`)!;
      // Share the turn of the wrist along the forearm.
      const axis = wrist.clone().sub(at(`fore_${s}`)).normalize();
      const rel = fore.clone().invert().multiply(q);
      let angle = 2 * Math.atan2(new THREE.Vector3(rel.x, rel.y, rel.z).dot(axis), rel.w);
      if (angle > Math.PI) angle -= 2 * Math.PI;
      if (angle < -Math.PI) angle += 2 * Math.PI;
      const twist = (k: number) => fore.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis, angle * k));
      put(`twist1_${s}`, twist(0.5));
      put(`twist2_${s}`, twist(1));
      put(`hand_${s}`, q);
    } else {
      for (const n of ["clavicle", "arm", "fore", "twist1", "twist2", "hand"]) put(`${n}_${s}`, chest.clone());
    }

    const grip = hand?.grip ?? 0;
    for (const f of FINGERS) {
      const thumb = f === "thumb";
      const dir = at(`${f}3_${s}`).clone().sub(at(`${f}1_${s}`)).normalize();
      // The thumb closes across the fingers rather than along with them.
      const across = at(`little1_${s}`).clone().sub(at(`index1_${s}`)).normalize();
      const to = thumb ? across.addScaledVector(fingers0, 0.6).addScaledVector(palm0, -0.6) : palm0;
      const axis = dir.clone().cross(to).normalize();
      let sum = 0;
      for (let k = 0; k < 3; k++) {
        sum += grip * (thumb ? THUMB : CURL)[k];
        put(`${f}${k + 1}_${s}`, world.get(`hand_${s}`)!.clone().multiply(new THREE.Quaternion().setFromAxisAngle(axis, sum)));
      }
    }
  }
  const hand = new THREE.Matrix4().compose(place.get("hand_r")!, world.get("hand_r")!, new THREE.Vector3(1, 1, 1));
  return { hips: place.get("hips")!, turns, hand };
}

/** Standing with nothing in the hands. */
export const STAND: Pose = {};
