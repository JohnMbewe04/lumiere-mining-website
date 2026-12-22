import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** A labelled point on the model that a DOM button follows. */
export interface Hotspot {
  id: string;
  position: THREE.Vector3;
  /** Stays visible even when it is on the far side. */
  always?: boolean;
  /** Set to false to hide the label. */
  on?: boolean;
}

/** Where the camera goes. Yaw 0 looks at the model's front. */
export interface View {
  yaw: number;
  pitch: number;
  target: [number, number, number];
  /** Height of the slice of the world that should fill the frame. */
  height: number;
  /** Width that must stay visible too, for narrow screens. */
  width: number;
}

export interface Model {
  root: THREE.Object3D;
  hotspots: Hotspot[];
  update(time: number, dt: number): void;
}

export const damp = (a: number, b: number, rate: number, dt: number) =>
  a + (b - a) * (1 - Math.exp(-rate * dt));

const TAU = Math.PI * 2;

// One small orbit viewer shared by the miner and the pump: studio lighting, a
// soft floor shadow, drag or arrow keys to turn, and nothing drawn while the
// canvas is off screen.
export class Viewer {
  readonly scene = new THREE.Scene();
  readonly renderer: THREE.WebGLRenderer;
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  private model: Model | null = null;
  private view: View;
  private now: View;
  private spin = 0;
  private spinGoal = 0;
  private touched = false;
  private visible = false;
  private raf = 0;
  private prev = 0;
  private time = 0;
  private slow = 1 / 60;
  private grace = 2;
  private room = 1;
  private markers = new Map<string, HTMLElement>();
  private cleanup: (() => void)[] = [];
  private v = new THREE.Vector3();
  private n = new THREE.Vector3();

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: { view: View; still: boolean; drift: number; floor?: number; shift?: () => number }
  ) {
    this.view = opts.view;
    this.now = { ...opts.view, target: [...opts.view.target] };
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    room.dispose();
    pmrem.dispose();
    this.bind();
  }

  setModel(model: Model, lightHeight: number) {
    this.model = model;
    this.scene.add(model.root);
    const s = lightHeight;
    const key = new THREE.DirectionalLight(0xfff2de, 2.3);
    key.position.set(s * 0.9, s * 1.7, s * 1.3);
    key.target.position.set(0, s * 0.45, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 5;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.012 * s;
    Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: s * 5 });
    const rim = new THREE.DirectionalLight(0xbfe4f0, 1.5);
    rim.position.set(-s, s, -s * 1.4);
    this.scene.add(key, key.target, rim);

    if (this.opts.floor !== undefined) {
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(s * 6, s * 6),
        new THREE.ShadowMaterial({ opacity: 0.22 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = this.opts.floor;
      floor.receiveShadow = true;
      this.scene.add(floor);
    }
    this.frame(0);
  }

  /** Follows a view without cancelling the visitor's own turn. */
  aim(view: View) {
    this.view = view;
  }

  /** Moves the camera to a view, turning the short way round. */
  look(view: View) {
    this.view = view;
    this.touched = true;
    const at = this.now.yaw + this.spin;
    this.now.yaw = at;
    this.spin = this.spinGoal = 0;
    this.now.yaw = view.yaw + ((((at - view.yaw) % TAU) + TAU * 1.5) % TAU) - Math.PI;
  }

  marker(id: string, el: HTMLElement | null) {
    if (el) this.markers.set(id, el);
    else this.markers.delete(id);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((f) => f());
    const seen = new Set<{ dispose(): void }>();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) seen.add(m.geometry);
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) seen.add((o as THREE.SkinnedMesh).skeleton);
      for (const mat of [m.material].flat()) {
        if (!mat) continue;
        seen.add(mat);
        for (const v of Object.values(mat)) if (v instanceof THREE.Texture) seen.add(v);
      }
      if ((o as THREE.DirectionalLight).isDirectionalLight) seen.add(o as THREE.DirectionalLight);
    });
    seen.forEach((x) => x.dispose());
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private bind() {
    const c = this.canvas;
    let dragging = false;
    let lastX = 0;
    const on = <K extends keyof HTMLElementEventMap>(k: K, f: (e: HTMLElementEventMap[K]) => void) => {
      c.addEventListener(k, f);
      this.cleanup.push(() => c.removeEventListener(k, f));
    };
    on("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      c.setPointerCapture(e.pointerId);
    });
    on("pointermove", (e) => {
      if (!dragging) return;
      this.touched = true;
      this.spinGoal -= ((e.clientX - lastX) / Math.max(280, c.clientWidth)) * Math.PI * 1.6;
      lastX = e.clientX;
    });
    const end = () => (dragging = false);
    on("pointerup", end);
    on("pointercancel", end);
    on("keydown", (e) => {
      const by = e.key === "ArrowLeft" ? -0.35 : e.key === "ArrowRight" ? 0.35 : 0;
      if (!by) return;
      e.preventDefault();
      this.touched = true;
      this.spinGoal += by;
    });

    const ro = new ResizeObserver(() => this.resize());
    ro.observe(c.parentElement!);
    const io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.raf) this.raf = requestAnimationFrame(this.loop);
    });
    io.observe(c);
    this.cleanup.push(() => ro.disconnect(), () => io.disconnect());
  }

  private loop = (t: number) => {
    if (!this.visible) {
      this.raf = 0;
      this.prev = 0;
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
    const dt = this.prev ? Math.min(0.05, (t - this.prev) / 1000) : 0;
    this.prev = t;
    this.frame(dt);
    // Trade a little sharpness for speed on slower devices.
    if (this.grace > 0) this.grace -= dt;
    else {
      this.slow = damp(this.slow, dt, 1.5, dt);
      const ratio = this.renderer.getPixelRatio();
      if (this.slow > 1 / 40 && ratio > 0.8) {
        this.renderer.setPixelRatio(Math.max(0.8, ratio * 0.8));
        this.resize();
        this.slow = 1 / 60;
        this.grace = 1.5;
      }
    }
  };

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Slides the model sideways to leave room for text beside it.
    const shift = this.opts.shift?.() ?? 0;
    if (shift) this.camera.setViewOffset(w, h, -shift * w, 0, w, h);
    else this.camera.clearViewOffset();
    this.room = 1 - 2 * shift;
    this.camera.updateProjectionMatrix();
    this.frame(0);
  }

  private frame(dt: number) {
    if (!this.model) return;
    this.time += dt;
    const { now, view } = this;
    const rate = this.opts.still ? 60 : 4.2;
    if (!this.touched && !this.opts.still) {
      this.spinGoal = Math.sin(this.time * 0.35) * this.opts.drift;
    }
    this.spin = damp(this.spin, this.spinGoal, this.opts.still ? 60 : 8, dt);
    now.yaw = damp(now.yaw, view.yaw, rate, dt);
    now.pitch = damp(now.pitch, view.pitch, rate, dt);
    now.height = damp(now.height, view.height, rate, dt);
    now.width = damp(now.width, view.width, rate, dt);
    for (let i = 0; i < 3; i++) now.target[i] = damp(now.target[i], view.target[i], rate, dt);

    const half = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const dist = Math.max(now.height / 2 / half, now.width / 2 / half / (this.camera.aspect * this.room));
    const yaw = now.yaw + this.spin;
    const cp = Math.cos(now.pitch);
    this.v.fromArray(now.target);
    this.camera.position.set(
      this.v.x + Math.sin(yaw) * cp * dist,
      this.v.y + Math.sin(now.pitch) * dist,
      this.v.z + Math.cos(yaw) * cp * dist
    );
    this.camera.lookAt(this.v);
    this.camera.updateMatrixWorld();
    this.model.update(this.time, dt);
    this.renderer.render(this.scene, this.camera);
    this.place();
  }

  private place() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    for (const spot of this.model!.hotspots) {
      const el = this.markers.get(spot.id);
      if (!el) continue;
      this.v.copy(spot.position);
      this.model!.root.localToWorld(this.v);
      // Fade points that have turned round to the far side.
      this.n.copy(this.camera.position).sub(this.v).setY(0).normalize();
      const out = this.n.dot(this.v.clone().setY(0).normalize());
      this.v.project(this.camera);
      const x = ((this.v.x + 1) / 2) * w;
      const y = ((1 - this.v.y) / 2) * h;
      const on = x > 8 && x < w - 8 && y > 8 && y < h - 8;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.visibility = on ? "visible" : "hidden";
      el.dataset.far = String(spot.on === false || (!spot.always && out < -0.25));
    }
  }
}

export function hasWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}
