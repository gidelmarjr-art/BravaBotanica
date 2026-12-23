/** Gera as imagens de produto a partir da mesma lata 3D do site. */
import "@fontsource/gloock/400.css";
import "@fontsource-variable/outfit";
import * as THREE from "three";
import { FLAVORS, type FlavorId } from "./data";
import { addLights, createCan, createStudio } from "./scene/can";
import { MIX, createPantry, type Kind } from "./scene/ingredients";
import { createDropletNormals, createLabel } from "./scene/label";

type Shot = { w: number; h: number; bg: string | null; build(scene: THREE.Scene): void };

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.append(renderer.domElement);

const init = (async () => {
  await Promise.all([document.fonts.load("40px Gloock", "Bâç"), document.fonts.load('500 40px "Outfit Variable"', "ã")]);
  const env = createStudio(renderer);
  const normals = createDropletNormals();
  const labels: Partial<Record<FlavorId, THREE.Texture>> = {};
  const labelOf = (id: FlavorId) => (labels[id] ??= createLabel(FLAVORS.find((f) => f.id === id)!, 4096, 16));
  const pantry = createPantry();
  const can = (id: FlavorId, x: number, y: number, z: number, rot: [number, number, number], s = 1) => {
    const g = createCan(labelOf(id), normals).group;
    g.position.set(x, y, z);
    g.rotation.set(...rot);
    g.scale.setScalar(s);
    g.traverse((o) => ((o.castShadow = true), (o.receiveShadow = true)));
    return g;
  };
  const thing = (k: Kind, x: number, y: number, z: number, s: number, rot: [number, number, number]) => {
    const o = pantry(k);
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    o.rotation.set(...rot);
    return o;
  };
  const floor = (scene: THREE.Scene, y: number, opacity: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity, color: "#1b2a20" }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    scene.add(m);
    const l = new THREE.DirectionalLight("#ffffff", 1.4);
    l.position.set(-3.5, 12, 4);
    l.castShadow = true;
    l.shadow.mapSize.set(4096, 4096);
    l.shadow.radius = 14;
    Object.assign(l.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 });
    scene.add(l);
  };

  const shots: Record<string, Shot> = {};
  for (const f of FLAVORS) {
    shots[`pack-${f.id}`] = {
      w: 880, h: 1100, bg: "#ecefe6",
      build: (s) => {
        floor(s, -1.86, 0.32);
        s.add(can(f.id, 0, 0, 0, [0, -0.06, 0]));
      },
    };
    const [a, b] = MIX[f.id];
    shots[`hover-${f.id}`] = {
      w: 880, h: 1100, bg: f.panel,
      build: (s) => {
        s.add(can(f.id, 0.1, -0.1, 0, [0.12, 0.2, -0.24], 1.12));
        s.add(thing(a, -1.45, 1.75, -1.6, 0.72, [0.4, 0.6, 0.2]), thing(a, 1.5, -1.5, 1.6, 0.56, [-0.3, -0.5, 0.6]));
        s.add(thing(b, 1.55, 1.75, -0.6, 0.6, [-0.2, 0.5, -0.6]), thing(b, -1.4, -1.35, 1.4, 0.52, [0.3, -0.4, 0.7]));
        s.add(thing("gelo", -1.6, 0.25, 1, 0.4, [0.5, 0.6, 0.2]), thing("gelo", 0.4, -2.35, 1.2, 0.44, [0.9, 0.3, 0.2]));
      },
    };
  }
  const ids: FlavorId[] = ["verde", "ambar", "hibisco"];
  const crowd = (s: THREE.Scene) => {
    for (let row = 0; row < 4; row++)
      for (let c = 0; c < 3; c++) {
        const x = (c - 1) * 2.25 + (row % 2 ? 0.55 : -0.55);
        s.add(can(ids[(row + c) % 3], x, 0, -row * 2.1, [0, -0.25 + ((row * 3 + c) % 5) * 0.13, 0]));
      }
  };
  shots.box = { w: 880, h: 1100, bg: "#ecefe6", build: (s) => { floor(s, -1.86, 0.36); crowd(s); } };
  shots["hover-box"] = {
    w: 880, h: 1100, bg: "#0c2a1a",
    build: (s) => {
      s.add(can("ambar", 0, 0.25, -0.6, [0.08, 0.05, 0.04], 0.98), can("verde", -1.35, -0.35, 0.8, [0.1, 0.22, 0.26], 0.92), can("hibisco", 1.35, -0.4, 0.9, [0.1, -0.1, -0.26], 0.92));
      s.add(thing("limao", -1.6, 2.1, -1, 0.6, [0.4, 0.5, 0]), thing("hibisco", 1.6, 2.0, -1, 0.6, [-0.2, -0.3, 0.4]), thing("gengibre", 0, -2.45, 1.4, 0.5, [0.3, 0.2, 0.3]));
    },
  };
  shots.novos = {
    w: 2000, h: 760, bg: null,
    build: (s) => FLAVORS.slice(3).forEach((f, i) => s.add(can(f.id, (i - 3.5) * 2.28, i % 2 ? -0.2 : 0.2, 0, [0.04, -0.06, (i % 2 ? -1 : 1) * 0.09]))),
  };
  shots["lata-rodape"] = { w: 900, h: 1200, bg: null, build: (s) => s.add(can("verde", 0, 0, 0, [0.16, 0.18, -0.3], 1.06)) };

  return (name: string) => {
    const shot = shots[name];
    const scene = new THREE.Scene();
    scene.environment = env;
    if (shot.bg) scene.background = new THREE.Color(shot.bg);
    addLights(scene);
    shot.build(scene);
    const cam = new THREE.PerspectiveCamera(24, shot.w / shot.h, 0.5, 80);
    if (name === "box") {
      cam.position.set(0, 12.5, 19);
      cam.lookAt(0, -0.7, -2.7);
    } else if (name === "novos") {
      cam.position.set(0, 0, 17.4);
    } else if (name.startsWith("pack")) {
      cam.position.set(0, 1.0, 13);
      cam.lookAt(0, 0.05, 0);
    } else {
      cam.position.set(0, 0, 12.4);
    }
    renderer.setPixelRatio(1);
    renderer.setSize(shot.w, shot.h);
    renderer.render(scene, cam);
    return renderer.domElement.toDataURL("image/png");
  };
})();

Object.assign(window, { shot: async (n: string) => (await init)(n) });
