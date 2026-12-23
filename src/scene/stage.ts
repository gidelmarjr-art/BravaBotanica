import * as THREE from "three";
import { flavorById, type FlavorId } from "../data";
import { CAN_HEIGHT, addLights, createCan, createStudio, type Can } from "./can";
import { MIX, createPantry, type Kind } from "./ingredients";
import { createDropletNormals, createLabel } from "./label";

/** Altura visível, em unidades da cena, no plano da lata. */
const VIEW_H = 10;
const FOV = 26;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const outBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

interface Spot {
  kind: Kind;
  /** Hero: fração da tela a partir do centro (-1 a 1). Sabor: unidades a partir da lata. */
  x: number;
  y: number;
  z: number;
  size: number;
  rot: [number, number, number];
}

const HERO: Spot[] = [
  { kind: "limao", x: -0.93, y: 0.36, z: 1, size: 0.86, rot: [0.25, 0.35, 0.2] },
  { kind: "limao", x: 0.9, y: 0.06, z: 1.2, size: 0.74, rot: [-0.3, -0.6, 0.5] },
  { kind: "limao", x: 0.27, y: 0.36, z: -2.4, size: 0.62, rot: [0.5, 0.7, 0] },
  { kind: "gengibre", x: -0.5, y: -0.16, z: 1.6, size: 0.78, rot: [0.3, -0.4, 0.6] },
  { kind: "gengibre", x: 0.6, y: 0.72, z: 0.4, size: 0.66, rot: [-0.4, 0.5, -0.4] },
  { kind: "gengibre", x: 0.44, y: -0.5, z: 1.2, size: 0.52, rot: [0.9, 0.3, 0.2] },
  { kind: "hortela", x: -0.3, y: 0.66, z: 0.8, size: 0.62, rot: [-0.3, 0.4, 0.9] },
  { kind: "hortela", x: -0.9, y: -0.08, z: 0.8, size: 0.66, rot: [0.2, 0.6, 1.9] },
  { kind: "hortela", x: 0.72, y: -0.24, z: 1.4, size: 0.6, rot: [-0.2, -0.5, -1.0] },
  { kind: "hortela", x: 0.3, y: 0.1, z: 1.4, size: 0.44, rot: [0.3, -0.5, -0.5] },
  { kind: "gota", x: -0.6, y: 0.8, z: 1, size: 0.13, rot: [0, 0, 0] },
  { kind: "gota", x: -0.42, y: 0.3, z: 2, size: 0.18, rot: [0, 0, 0] },
  { kind: "gota", x: -0.28, y: 0.08, z: 2, size: 0.11, rot: [0, 0, 0] },
  { kind: "gota", x: -0.68, y: 0.2, z: 1, size: 0.09, rot: [0, 0, 0] },
  { kind: "gota", x: -0.31, y: -0.5, z: 2, size: 0.15, rot: [0, 0, 0] },
  { kind: "gota", x: 0.33, y: -0.16, z: 2, size: 0.17, rot: [0, 0, 0] },
  { kind: "gota", x: 0.46, y: 0.24, z: 1.5, size: 0.1, rot: [0, 0, 0] },
  { kind: "gota", x: 0.76, y: 0.42, z: 1, size: 0.15, rot: [0, 0, 0] },
  { kind: "gota", x: 0.12, y: 0.68, z: 1, size: 0.12, rot: [0, 0, 0] },
  { kind: "gota", x: 0.58, y: -0.02, z: 1, size: 0.08, rot: [0, 0, 0] },
];

const ring = (a: Kind, b: Kind): Spot[] => [
  { kind: a, x: -1.75, y: 3.5, z: -0.6, size: 0.86, rot: [0.4, 0.6, 0.2] },
  { kind: a, x: 3.35, y: 2.0, z: 0.6, size: 0.78, rot: [-0.5, -0.5, 0.6] },
  { kind: a, x: 3.0, y: -2.1, z: 1, size: 0.8, rot: [0.3, 0.3, 1] },
  { kind: a, x: -0.7, y: -3.75, z: 0.8, size: 0.56, rot: [0.9, -0.2, 0] },
  { kind: b, x: 2.35, y: 3.65, z: -1, size: 0.7, rot: [-0.2, 0.5, -0.5] },
  { kind: b, x: -2.75, y: 0.7, z: 0.8, size: 0.74, rot: [0.2, -0.4, 0.4] },
  { kind: b, x: -2.3, y: -2.3, z: -0.8, size: 0.5, rot: [0.4, 0.6, 2.4] },
  { kind: b, x: 1.8, y: -3.8, z: 0.4, size: 0.58, rot: [0.8, 0.1, 1.6] },
  { kind: "gelo", x: 2.55, y: 2.85, z: 1, size: 0.56, rot: [0.5, 0.6, 0.2] },
  { kind: "gelo", x: -3.2, y: -0.9, z: 0.3, size: 0.46, rot: [0.9, 0.2, 0.5] },
  { kind: "gelo", x: 3.9, y: -3.2, z: 0.6, size: 0.5, rot: [0.3, 0.9, 0.4] },
  { kind: "gota", x: -1.9, y: 2.0, z: 1.6, size: 0.12, rot: [0, 0, 0] },
  { kind: "gota", x: 2.6, y: 0.2, z: 1.6, size: 0.15, rot: [0, 0, 0] },
  { kind: "gota", x: -1.7, y: -3.1, z: 1.4, size: 0.1, rot: [0, 0, 0] },
];

const TAU = Math.PI * 2;

export interface StageOptions {
  /** O primeiro já aparece na lata; os outros são preparados aos poucos. */
  flavors: FlavorId[];
  reduced: boolean;
  /** true na página inicial, onde a lata sai do hero. false na página de sabores, onde ela já chega no lugar. */
  hero: boolean;
}

interface Item extends Spot {
  obj: THREE.Object3D;
  set: "hero" | FlavorId;
  phase: number;
  weight: number;
}

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 1, 80);
  private can: Can;
  private labels: Partial<Record<FlavorId, THREE.Texture>> = {};
  private pantry = createPantry();
  private reduced: boolean;
  private hero: boolean;
  private labelSize: number;
  private aniso: number;
  private warm = 0;
  private items: Item[] = [];
  private flavor: FlavorId;
  private shown: FlavorId;
  private spin = 0;
  private spinTo = 0;
  private p = 0;
  private exit = 0;
  private pTo = 0;
  private exitTo = 0;
  private intro = 0;
  private started = false;
  private viewW = 16;
  private narrow = false;
  private raf = 0;
  private last = 0;
  private mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  constructor(canvas: HTMLCanvasElement, { flavors, reduced, hero }: StageOptions) {
    const small = window.innerWidth < 800;
    this.reduced = reduced;
    this.hero = hero;
    this.flavor = this.shown = flavors[0];
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 2 : 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.camera.position.z = VIEW_H / 2 / Math.tan((FOV / 2) * (Math.PI / 180));
    this.scene.environment = createStudio(this.renderer);
    addLights(this.scene);

    this.aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    // Com onze rótulos na mesma página, cada um fica menor para caber na memória do celular.
    this.labelSize = (small ? 2048 : 4096) / (hero ? 1 : 2);
    this.can = createCan(this.labelOf(this.flavor), createDropletNormals());
    this.scene.add(this.can.group);

    if (hero) {
      this.add("hero", HERO);
      for (const id of flavors) this.prepare(id);
    } else {
      this.p = this.pTo = 1;
      this.prepare(this.flavor);
      this.warmUp(flavors.slice(1));
    }

    this.resize();
    // Compila tudo antes da entrada, para a primeira rolagem não engasgar.
    for (const it of this.items) it.obj.visible = true;
    this.renderer.render(this.scene, this.camera);
    if (!reduced && matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", this.onMove, { passive: true });
  }

  private add(set: Item["set"], spots: Spot[]) {
    spots.forEach((sp, i) => {
      const obj = this.pantry(sp.kind);
      obj.visible = false;
      this.scene.add(obj);
      this.items.push({ ...sp, obj, set, phase: i * 1.7, weight: 0 });
    });
  }

  private labelOf(id: FlavorId) {
    return (this.labels[id] ??= createLabel(flavorById(id), this.labelSize, this.aniso));
  }

  /** Rótulo e ingredientes de um sabor, prontos na placa de vídeo. */
  private prepare(id: FlavorId) {
    this.renderer.initTexture(this.labelOf(id));
    if (!this.items.some((it) => it.set === id)) this.add(id, ring(...MIX[id]));
  }

  /** Prepara um sabor por vez, com folga entre eles, para a página não travar. */
  private warmUp(ids: FlavorId[]) {
    const [id, ...rest] = ids;
    if (!id) return;
    this.warm = window.setTimeout(() => {
      this.prepare(id);
      this.renderer.compile(this.scene, this.camera);
      this.warmUp(rest);
    }, 260);
  }

  private onMove = (e: PointerEvent) => {
    this.mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };

  resize() {
    const el = this.renderer.domElement;
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.viewW = VIEW_H * (w / h);
    this.narrow = w / h < 0.9;
    if (!this.raf) this.draw(0);
  }

  /** p: 0 no hero, 1 na seção de sabores. exit: 0 a 1 enquanto a vitrine cobre o palco. */
  setProgress(p: number, exit: number) {
    this.pTo = p;
    this.exitTo = exit;
  }

  setFlavor(id: FlavorId) {
    if (id === this.flavor) return;
    this.flavor = id;
    this.prepare(id);
    if (this.reduced) {
      this.shown = id;
      this.spin = this.spinTo = 0;
      this.can.setLabel(this.labelOf(id));
      if (!this.raf) this.draw(0);
    } else this.spinTo = Math.ceil((this.spinTo + Math.PI) / TAU) * TAU;
  }

  /** Gira a lata pelo arraste, em radianos. */
  drag(by: number) {
    this.spinTo += by;
    if (this.reduced) this.spin = this.spinTo;
  }

  /** Mostra o verso, ou volta para a frente. */
  flip() {
    this.spinTo = (Math.round(this.spinTo / Math.PI) + 1) * Math.PI;
    if (this.reduced) this.spin = this.spinTo;
  }

  start() {
    this.started = true;
  }

  play() {
    if (this.raf) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.draw(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private draw(dt: number) {
    const t = this.reduced ? 0 : this.last / 1000;
    const ease = this.reduced ? 1 : 1 - Math.exp(-dt * 9);
    this.p += (this.pTo - this.p) * ease;
    this.exit += (this.exitTo - this.exit) * ease;
    if (this.started) this.intro = this.reduced ? 3 : Math.min(3, this.intro + dt);
    this.mouse.x += (this.mouse.tx - this.mouse.x) * ease * 0.5;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * ease * 0.5;

    // Giro da troca de sabor: o rótulo muda quando a frente está de costas.
    this.spin += (this.spinTo - this.spin) * (1 - Math.exp(-dt * 5));
    if (this.shown !== this.flavor && this.spinTo - this.spin < Math.PI) {
      this.shown = this.flavor;
      this.can.setLabel(this.labelOf(this.flavor));
    }

    const { p, narrow, viewW } = this;
    const move = smooth(p, 0.05, 0.85);
    const entrance = this.reduced ? 1 : 1 - Math.pow(1 - clamp(this.intro / 1.1), 4);

    const heroScale = narrow ? Math.min(1.72, (viewW * 0.62) / 2) : 2;
    const flavScale = narrow ? Math.min(this.hero ? 1.12 : 1.03, (viewW * 0.46) / 2) : Math.min(1.78, viewW * 0.115);
    const heroY = narrow ? -2.0 : -2.15;
    const flavX = narrow ? 0 : viewW * 0.19;
    const flavY = narrow ? (this.hero ? -0.35 : 0.72) : this.hero ? -0.1 : 0.15;

    const g = this.can.group;
    const scale = mix(heroScale, flavScale, move);
    g.scale.setScalar(scale);
    g.position.set(
      mix(0, flavX, smooth(p, 0.1, 0.9)),
      mix(heroY, flavY, move) - (1 - entrance) * 9 + Math.sin(t * 0.9) * 0.06 * move,
      0,
    );
    const turn = this.reduced ? 0 : Math.PI * 2 * smooth(p, 0.04, 0.96);
    g.rotation.set(
      0.05 * (1 - move) + 0.1 * move + this.mouse.y * 0.05,
      -turn + this.spin + mix(-0.05, 0.12, move) + this.exit * 1.5 + this.mouse.x * 0.14 + (1 - entrance) * 1.4,
      mix(0, -0.13, move) + Math.sin(clamp(p) * Math.PI) * 0.2 - (1 - entrance) * 0.35,
    );

    for (const it of this.items) {
      let target: number;
      let bx: number;
      let by: number;
      let k = 1;
      if (it.set === "hero") {
        const inT = this.reduced ? 1 : clamp((this.intro - 0.55 - it.phase * 0.035) / 0.6);
        target = (inT <= 0 ? 0 : outBack(inT)) * (1 - smooth(p, 0.04, 0.32));
        it.weight = target;
        k = narrow ? 0.62 : 1;
        bx = it.x * (viewW / 2) * (1 + p * 0.9);
        by = it.y * (VIEW_H / 2) * (narrow ? 0.86 : 1) + p * (3 + it.z);
      } else {
        const order = (it.phase / 1.7) * 0.018;
        target = it.set === this.shown && !((narrow || !this.hero) && it.y < -3) ? smooth(p, 0.42 + order, 0.68 + order) : 0;
        it.weight += (target - it.weight) * (this.reduced ? 1 : 1 - Math.exp(-dt * (target > it.weight ? 5 : 11)));
        const spread = 0.55 + 0.45 * it.weight;
        k = flavScale / 1.62;
        const squeeze = narrow ? 0.8 : 1;
        bx = g.position.x + it.x * k * squeeze * spread;
        by = flavY + it.y * k * spread - (1 - smooth(p, 0.4, 1)) * 2 + this.exit * it.z * 0.8;
      }
      it.obj.visible = it.weight > 0.004;
      if (!it.obj.visible) continue;
      const depth = 1 + it.z * 0.05;
      it.obj.position.set(
        bx - this.mouse.x * 0.12 * it.z,
        by + Math.sin(t * 0.8 + it.phase) * 0.09 * depth + this.mouse.y * 0.08 * it.z,
        it.z * 1.1 + (it.set !== "hero" && it.z < 0 ? -1.4 : it.z < 0 ? -1 : 1.2),
      );
      it.obj.scale.setScalar(Math.max(0.0001, it.size * k * it.weight));
      it.obj.rotation.set(
        it.rot[0] + Math.sin(t * 0.5 + it.phase) * 0.16,
        it.rot[1] + Math.cos(t * 0.42 + it.phase) * 0.2 + p * 1.6 * (it.set === "hero" ? 1 : 0),
        it.rot[2] + Math.sin(t * 0.3 + it.phase) * 0.12 + (1 - it.weight) * 1.2,
      );
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.pause();
    clearTimeout(this.warm);
    window.removeEventListener("pointermove", this.onMove);
    this.renderer.dispose();
  }
}

export { CAN_HEIGHT };
