import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import type { FlavorId } from "../data";

export type Kind =
  | "limao" | "gengibre" | "hortela" | "hibisco" | "gelo" | "gota"
  | "tangerina" | "alecrim" | "maracuja" | "manjericao" | "melancia" | "pitanga" | "pimenta" | "jabuticaba" | "canela"
  | "mate" | "cunha" | "capim" | "coco" | "taiti";

/** Os dois ingredientes que cercam a lata de cada sabor. */
export const MIX: Record<FlavorId, [Kind, Kind]> = {
  verde: ["limao", "hortela"],
  ambar: ["gengibre", "limao"],
  hibisco: ["hibisco", "hortela"],
  tangerina: ["tangerina", "alecrim"],
  maracuja: ["maracuja", "manjericao"],
  melancia: ["melancia", "hortela"],
  pitanga: ["pitanga", "pimenta"],
  jabuticaba: ["jabuticaba", "canela"],
  mate: ["mate", "limao"],
  cunha: ["cunha", "capim"],
  coco: ["coco", "taiti"],
};

const paint = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) => {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

let s = 11;
const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

interface Citrus { segments: number; edge: string; pith: string; light: string; dark: string; pale: string; deep: string; rind: string; tone?: string }

function citrusSlice(o: Citrus) {
  const face = paint(512, 512, (c) => {
    c.fillStyle = o.edge;
    c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    c.fillStyle = o.pith;
    c.beginPath();
    c.arc(0, 0, 238, 0, 7);
    c.fill();
    const half = 558 / o.segments;
    for (let i = 0; i < o.segments; i++) {
      c.save();
      c.rotate((i / o.segments) * Math.PI * 2);
      c.beginPath();
      c.moveTo(18, 0);
      c.lineTo(196, -half);
      c.quadraticCurveTo(226, 0, 196, half);
      c.closePath();
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 220);
      g.addColorStop(0, o.light);
      g.addColorStop(1, o.dark);
      c.fillStyle = g;
      c.fill();
      c.clip();
      for (let k = 0; k < 46; k++) {
        const a = (rnd() - 0.5) * 0.62;
        const r = 40 + rnd() * 160;
        c.strokeStyle = rnd() > 0.5 ? o.pale : o.deep;
        c.lineWidth = 2 + rnd() * 5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a) * (r + 26), Math.sin(a) * (r + 26));
        c.stroke();
      }
      c.restore();
    }
  });
  const faceMat = new THREE.MeshPhysicalMaterial({ map: face, color: o.tone ?? "#d2c8b4", specularIntensity: o.tone ? 0.1 : 1, roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.3, envMapIntensity: 0.35 });
  const rind = new THREE.MeshPhysicalMaterial({ color: o.rind, roughness: 0.42, clearcoat: 0.4 });
  const geo = new THREE.CylinderGeometry(0.98, 0.98, 0.17, 64);
  geo.rotateX(Math.PI / 2);
  const edge = new THREE.TorusGeometry(0.965, 0.085, 14, 64);
  return () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, [rind, faceMat, faceMat]), new THREE.Mesh(edge, rind));
    return g;
  };
}

function gingerSlice() {
  const outline = (k: number) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const r = (0.84 + 0.1 * Math.sin(a * 2 + 0.6) + 0.07 * Math.sin(a * 3 + 2) + 0.03 * Math.sin(a * 7)) * k;
      pts.push(new THREE.Vector2(Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.86));
    }
    return new THREE.Shape(pts);
  };
  const geo = new THREE.ExtrudeGeometry(outline(1), { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 40 });
  geo.translate(0, 0, -0.06);
  const uv = geo.attributes.uv;
  const p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.3 + 0.5, p.getY(i) / 2.3 + 0.5);
  const tex = paint(512, 512, (c) => {
    c.fillStyle = "#e2b244";
    c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    c.scale(1.12, 0.86);
    c.fillStyle = "#edc862";
    c.beginPath();
    c.arc(0, 0, 150, 0, 7);
    c.fill();
    c.strokeStyle = "rgba(196,146,44,.55)";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 152, 0, 7);
    c.stroke();
    for (let i = 0; i < 620; i++) {
      const a = rnd() * 7;
      const r = Math.sqrt(rnd()) * 205;
      c.fillStyle = rnd() > 0.45 ? "rgba(186,134,38,.4)" : "rgba(255,248,212,.7)";
      c.beginPath();
      c.arc(Math.cos(a) * r, Math.sin(a) * r, 1 + rnd() * 2.6, 0, 7);
      c.fill();
    }
  });
  const face = new THREE.MeshPhysicalMaterial({ map: tex, color: "#cfc3ae", envMapIntensity: 0.35, roughness: 0.55, clearcoat: 0.15, clearcoatRoughness: 0.35 });
  const skin = new THREE.MeshStandardMaterial({ color: "#94642f", roughness: 0.8 });
  return () => new THREE.Mesh(geo, [face, skin]);
}

interface Leaf { teeth: number; width: number; top: string; bottom: string; vein: string }

function leafMaker(o: Leaf) {
  const shape = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(256, 1010);
    const n = 13;
    for (const side of [1, -1]) {
      for (let i = 0; i <= n; i++) {
        const t = side === 1 ? i / n : 1 - i / n;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * o.width;
        const y = 1010 - t * 996;
        c.lineTo(256 + side * w, y + 16);
        c.lineTo(256 + side * (w + (t > 0.03 && t < 0.97 ? o.teeth : 0)), y);
      }
    }
    c.closePath();
  };
  const veins = (c: CanvasRenderingContext2D, color: string, k: number) => {
    c.strokeStyle = color;
    c.lineCap = "round";
    c.lineWidth = 11 * k;
    c.beginPath();
    c.moveTo(256, 1010);
    c.lineTo(256, 40);
    c.stroke();
    for (let i = 0; i < 8; i++) {
      const y = 900 - i * 104;
      c.lineWidth = (7 - i * 0.5) * k;
      for (const d of [1, -1]) {
        c.beginPath();
        c.moveTo(256, y);
        c.quadraticCurveTo(256 + d * 110, y - 50, 256 + d * 215, y - 160);
        c.stroke();
      }
    }
  };
  const color = paint(512, 1024, (c) => {
    shape(c);
    c.clip();
    const g = c.createLinearGradient(0, 0, 512, 1024);
    g.addColorStop(0, o.top);
    g.addColorStop(1, o.bottom);
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(150,214,96,.13)" : "rgba(8,60,20,.14)";
      c.beginPath();
      c.arc(rnd() * 512, rnd() * 1024, 8 + rnd() * 26, 0, 7);
      c.fill();
    }
    veins(c, o.vein, 0.7);
  });
  const bump = paint(512, 1024, (c) => {
    c.fillStyle = "#999";
    c.fillRect(0, 0, 512, 1024);
    c.filter = "blur(5px)";
    veins(c, "#222", 2);
  }, false);
  const geo = new THREE.PlaneGeometry(1, 2, 12, 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    p.setZ(i, Math.abs(x) * 0.42 - y * y * 0.24 + Math.sin(y * 7) * Math.abs(x) * 0.08);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ map: color, bumpMap: bump, bumpScale: 3, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 });
  return () => new THREE.Mesh(geo, mat);
}

function hibiscusFlower() {
  const petalTex = paint(256, 256, (c) => {
    const g = c.createLinearGradient(0, 256, 0, 0);
    g.addColorStop(0, "#5a0426");
    g.addColorStop(0.35, "#c1124f");
    g.addColorStop(1, "#ff5b86");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = "rgba(110,4,46,.35)";
    for (let i = -6; i <= 6; i++) {
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(128 + i * 3, 256);
      c.quadraticCurveTo(128 + i * 13, 130, 128 + i * 24, 10);
      c.stroke();
    }
  });
  const petal = new THREE.PlaneGeometry(1, 1, 16, 16);
  const p = petal.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2;
    const t = p.getY(i) + 0.5;
    const w = 0.08 + Math.sin(Math.min(t * 1.12, 1) * Math.PI * 0.62) * 0.5;
    const y = t * (1.06 - u * u * 0.16);
    p.setXYZ(i, u * w, y, 0.1 + 0.42 * t - 0.36 * t * t + u * 0.12 + Math.sin(u * 7 + t * 5) * 0.05 * t);
  }
  petal.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ map: petalTex, color: "#cfc0c4", envMapIntensity: 0.6, side: THREE.DoubleSide, roughness: 0.5, sheen: 0.25, sheenColor: new THREE.Color("#ffb3c8") });
  const stem = new THREE.CylinderGeometry(0.022, 0.035, 0.8, 10);
  stem.rotateX(Math.PI / 2);
  stem.translate(0, 0, 0.42);
  const stemMat = new THREE.MeshStandardMaterial({ color: "#ffb6a6", roughness: 0.6 });
  const pollen = new THREE.SphereGeometry(0.036, 8, 8);
  const pollenMat = new THREE.MeshStandardMaterial({ color: "#ffd84a", roughness: 0.6 });
  return () => {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const m = new THREE.Mesh(petal, mat);
      m.rotation.z = (i / 5) * Math.PI * 2;
      g.add(m);
    }
    g.add(new THREE.Mesh(stem, stemMat));
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(pollen, pollenMat);
      m.position.set(Math.cos(i * 2.4) * 0.08, Math.sin(i * 2.4) * 0.08, 0.5 + i * 0.021);
      g.add(m);
    }
    return g;
  };
}

/** Gelo e água: quase transparentes de frente, brilhantes na borda. */
function clearMaterial(center: number, tint: string) {
  const m = new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.06, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: 1.7, clearcoat: 1 });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      `float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 1.8);
       float lum = dot(outgoingLight, vec3(0.3333));
       diffuseColor.a = clamp(mix(${center.toFixed(2)}, 0.8, edge) + smoothstep(0.9, 2.2, lum) * 0.6, 0.0, 1.0);
       #include <opaque_fragment>`,
    );
  };
  return m;
}

function iceCube() {
  const geo = new RoundedBoxGeometry(1.2, 1.2, 1.2, 6, 0.16);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 1 + 0.035 * Math.sin(x * 5 + y * 3) + 0.03 * Math.sin(z * 6 - x * 2);
    p.setXYZ(i, x * n, y * n, z * n);
  }
  geo.computeVertexNormals();
  const outer = clearMaterial(0.2, "#e4f4f4");
  const core = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.1, depthWrite: false });
  const coreGeo = new THREE.IcosahedronGeometry(0.36, 1);
  return () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(coreGeo, core), new THREE.Mesh(geo, outer));
    return g;
  };
}

function drop() {
  const geo = new THREE.SphereGeometry(1, 28, 20);
  geo.scale(1, 1.14, 1);
  const mat = clearMaterial(0.1, "#eefafa");
  return () => new THREE.Mesh(geo, mat);
}

const lump = (geo: THREE.BufferGeometry, f: (x: number, y: number, z: number) => [number, number, number]) => {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i)));
  geo.computeVertexNormals();
  return geo;
};
const gloss = (color: string, roughness = 0.3, clearcoat = 0.7) => new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat, clearcoatRoughness: 0.2, envMapIntensity: 0.7 });
const matte = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide });
const group = (...o: THREE.Object3D[]) => new THREE.Group().add(...o);
const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.z = rz;
  return m;
};

/** Meia fruta virada para a frente: casca atrás e o corte em z = 0. */
const halfShell = () => {
  const g = new THREE.SphereGeometry(1, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  g.rotateX(-Math.PI / 2);
  return g;
};

function passionHalf() {
  const face = paint(512, 512, (c) => {
    c.fillStyle = "#f4e6b8";
    c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 256, 20, 256, 256, 200);
    g.addColorStop(0, "#f7b51c");
    g.addColorStop(1, "#e08a06");
    c.fillStyle = g;
    c.beginPath();
    c.arc(256, 256, 196, 0, 7);
    c.fill();
    for (let i = 0; i < 90; i++) {
      const a = rnd() * 7, r = Math.sqrt(rnd()) * 180;
      c.fillStyle = rnd() > 0.5 ? "rgba(255,222,110,.35)" : "rgba(190,92,0,.22)";
      c.beginPath();
      c.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 12 + rnd() * 20, 0, 7);
      c.fill();
    }
  });
  const shell = halfShell();
  const rind = new THREE.MeshPhysicalMaterial({ color: "#d99a10", roughness: 0.5, clearcoat: 0.3, side: THREE.DoubleSide });
  const cut = new THREE.CircleGeometry(0.985, 64);
  const cutMat = new THREE.MeshPhysicalMaterial({ map: face, color: "#dcb468", specularIntensity: 0.1, roughness: 0.5, clearcoat: 0.05, envMapIntensity: 0.25 });
  const pulp = new THREE.SphereGeometry(1, 16, 12);
  const pulpMat = new THREE.MeshPhysicalMaterial({ color: "#e08000", specularIntensity: 0.3, roughness: 0.3, clearcoat: 0.3, transparent: true, opacity: 0.4, envMapIntensity: 0.3 });
  const seedMat = gloss("#1c1210", 0.35);
  const spots: [number, number][] = [];
  for (const [n, r] of [[14, 0.6], [9, 0.37], [4, 0.14]] as const) for (let i = 0; i < n; i++) spots.push([(i / n) * Math.PI * 2 + r * 5, r]);
  return () => {
    const g = group(put(shell, rind), put(cut, cutMat, 0, 0, 0.005));
    for (const [a, r] of spots) {
      const seed = put(pulp, seedMat, Math.cos(a) * r, Math.sin(a) * r, 0.05, a);
      seed.scale.set(0.085, 0.05, 0.045);
      const sac = put(pulp, pulpMat, Math.cos(a) * r, Math.sin(a) * r, 0.05, a);
      sac.scale.set(0.14, 0.095, 0.085);
      g.add(seed, sac);
    }
    return g;
  };
}

function coconutHalf() {
  const husk = paint(512, 256, (c) => {
    c.fillStyle = "#6b4526";
    c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 900; i++) {
      c.strokeStyle = rnd() > 0.5 ? "rgba(168,118,70,.5)" : "rgba(48,26,12,.5)";
      c.lineWidth = 1 + rnd() * 2;
      const x = rnd() * 512, y = rnd() * 256;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (rnd() - 0.5) * 14, y + 14 + rnd() * 34);
      c.stroke();
    }
  });
  const shell = halfShell();
  const inner = halfShell();
  inner.scale(0.74, 0.74, 0.7);
  const huskMat = new THREE.MeshStandardMaterial({ map: husk, bumpMap: husk, bumpScale: 4, roughness: 0.95, side: THREE.DoubleSide });
  const meat = new THREE.MeshPhysicalMaterial({ color: "#eae6dc", roughness: 0.4, clearcoat: 0.3, side: THREE.DoubleSide, envMapIntensity: 0.6 });
  const edge = new THREE.RingGeometry(0.735, 0.945, 64);
  const rim = new THREE.TorusGeometry(0.965, 0.035, 10, 64);
  return () => group(put(shell, huskMat), put(inner, meat, 0, 0, 0.002), put(edge, meat, 0, 0, 0.004), put(rim, huskMat));
}

function melonWedge() {
  const R = 1.75;
  const shape = new THREE.Shape();
  const a0 = -Math.PI / 2 - 0.56;
  shape.moveTo(0, 0);
  shape.lineTo(Math.cos(a0) * R, Math.sin(a0) * R);
  shape.absarc(0, 0, R, a0, a0 + 1.12, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 32 });
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 4 + 0.5, p.getY(i) / 4 + 0.5);
  geo.translate(0, 0.98, -0.15);
  const tex = paint(1024, 1024, (c) => {
    c.translate(512, 512);
    const disc = (r: number, fill: string) => {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(0, 0, r * 256, 0, 7);
      c.fill();
    };
    disc(2, "#1f6a2c");
    disc(1.7, "#bfe08a");
    disc(1.63, "#f7efd6");
    disc(1.54, "#f0556a");
    disc(1.42, "#e42c46");
    for (let i = 0; i < 700; i++) {
      const a = rnd() * 7, r = Math.sqrt(rnd()) * 355;
      c.fillStyle = rnd() > 0.5 ? "rgba(255,150,150,.22)" : "rgba(170,8,34,.2)";
      c.beginPath();
      c.arc(Math.cos(a) * r, Math.sin(a) * r, 3 + rnd() * 8, 0, 7);
      c.fill();
    }
  });
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, color: "#d88a8a", specularIntensity: 0.1, roughness: 0.5, clearcoat: 0.05, envMapIntensity: 0.25 });
  const seed = new THREE.SphereGeometry(1, 12, 10);
  const seedMat = gloss("#1b0f0d");
  const spots = [[0, 0.32], [-0.22, -0.02], [0.2, 0.02], [-0.42, -0.36], [0, -0.32], [0.4, -0.34]] as const;
  return () => {
    const g = group(new THREE.Mesh(geo, mat));
    for (const [x, y] of spots)
      for (const z of [0.18, -0.18]) {
        const m = put(seed, seedMat, x, y, z, -x * 0.9);
        m.scale.set(0.045, 0.075, 0.025);
        g.add(m);
      }
    return g;
  };
}

function pitangaFruit() {
  const body = lump(new THREE.SphereGeometry(0.85, 96, 48), (x, y, z) => {
    const a = Math.atan2(z, x), side = Math.hypot(x, z) / 0.85;
    const k = 1 + 0.085 * Math.cos(a * 8) * side;
    return [x * k, y * 0.82 - 0.16 * Math.exp(-side * side * 14) * Math.sign(y), z * k];
  });
  const skin = gloss("#c40d1c", 0.22, 0.9);
  const stem = new THREE.CylinderGeometry(0.025, 0.03, 0.7, 8);
  const green = matte("#5d8a35");
  const sepal = new THREE.ConeGeometry(0.09, 0.34, 6);
  return () => {
    const g = group(put(body, skin), put(stem, green, 0, 0.86, 0));
    for (let i = 0; i < 4; i++) {
      const m = put(sepal, green);
      const a = (i / 4) * Math.PI * 2;
      m.position.set(Math.cos(a) * 0.14, -0.6, Math.sin(a) * 0.14);
      m.rotation.set(Math.PI - Math.sin(a) * 0.7, 0, Math.cos(a) * 0.7);
      g.add(m);
    }
    return g;
  };
}

function pinkPepper() {
  const berry = new THREE.SphereGeometry(0.22, 24, 18);
  const skins = [gloss("#e0486a", 0.45, 0.4), gloss("#c92f50", 0.45, 0.4), gloss("#ee7a8e", 0.45, 0.4)];
  const twig = matte("#8a6a3a");
  const main = new THREE.CylinderGeometry(0.022, 0.03, 1.7, 8);
  const spots = [[0, 0.95, 0], [-0.3, 0.6, 0.1], [0.32, 0.5, -0.06], [-0.38, 0.1, -0.08], [0.36, 0.02, 0.14], [-0.28, -0.38, 0.12], [0.26, -0.46, -0.1], [0.02, 0.26, 0.28]] as const;
  return () => {
    const g = group(put(main, twig));
    spots.forEach(([x, y, z], i) => {
      g.add(put(berry, skins[i % 3], x, y, z));
      const from = new THREE.Vector3(0, y - 0.3, 0), to = new THREE.Vector3(x, y, z), len = from.distanceTo(to);
      const m = put(new THREE.CylinderGeometry(0.014, 0.014, len, 6), twig);
      m.position.copy(from).lerp(to, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
      g.add(m);
    });
    return g;
  };
}

function jabuticabaBunch() {
  const berry = new THREE.SphereGeometry(0.56, 40, 28);
  const skin = new THREE.MeshPhysicalMaterial({ color: "#1c0d26", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  const crown = new THREE.TorusGeometry(0.07, 0.025, 6, 10);
  const dry = matte("#7a5a44");
  const spots = [[-0.52, 0.3, 0, 0.5], [0.5, 0.36, 0.1, -0.3], [0.02, -0.5, 0.18, 0.1]] as const;
  return () => {
    const g = new THREE.Group();
    for (const [x, y, z, t] of spots) {
      const c = put(crown, dry, Math.sin(t) * 0.2, 0.2, 0.488);
      c.rotation.x = -0.38;
      const one = group(put(berry, skin), c);
      one.position.set(x, y, z);
      one.rotation.z = t;
      g.add(one);
    }
    return g;
  };
}

function cinnamon() {
  const out: THREE.Vector2[] = [], back: THREE.Vector2[] = [];
  for (let i = 0; i <= 60; i++) {
    const a = (i / 60) * Math.PI * 3.3, r = 0.1 + (i / 60) * 0.18;
    out.push(new THREE.Vector2(Math.cos(a) * (r + 0.045), Math.sin(a) * (r + 0.045)));
    back.unshift(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape([...out, ...back]), { depth: 2.3, bevelEnabled: false, steps: 1 });
  geo.translate(0, 0, -1.15);
  geo.rotateX(Math.PI / 2);
  const bark = paint(256, 256, (c) => {
    c.fillStyle = "#96552a";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 240; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(196,128,72,.35)" : "rgba(78,36,12,.35)";
      c.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 3, 20 + rnd() * 70);
    }
  });
  bark.wrapS = bark.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshStandardMaterial({ map: bark, bumpMap: bark, bumpScale: 2, roughness: 0.85, side: THREE.DoubleSide });
  return () => {
    const a = put(geo, mat, -0.2, 0, 0, 0.16), b = put(geo, mat, 0.24, 0.05, 0.16, -0.24);
    b.rotation.y = 2;
    return group(a, b);
  };
}

function rosemary() {
  const needle = new THREE.ConeGeometry(0.045, 0.62, 6);
  needle.translate(0, 0.31, 0);
  needle.scale(1, 1, 0.55);
  const greens = [matte("#4f7a45"), matte("#6d9a5c"), matte("#3b6338")];
  const stem = new THREE.CylinderGeometry(0.025, 0.045, 2.2, 8);
  const wood = matte("#77663f");
  return () => {
    const g = group(put(stem, wood));
    for (let i = 0; i < 64; i++) {
      const t = i / 63, holder = new THREE.Group(), m = put(needle, greens[i % 3]);
      m.rotation.z = -(0.95 - t * 0.55);
      m.scale.setScalar(1 - t * 0.35);
      holder.add(m);
      holder.position.y = -0.95 + t * 2.02;
      holder.rotation.y = i * 2.4;
      g.add(holder);
    }
    return g;
  };
}

function lemongrass() {
  const tex = paint(64, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#5f9a3c");
    g.addColorStop(0.65, "#a9c964");
    g.addColorStop(1, "#efe9c4");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 512);
    c.fillStyle = "rgba(255,255,220,.35)";
    c.fillRect(29, 0, 6, 512);
  });
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.5, clearcoat: 0.2, envMapIntensity: 0.5 });
  const blade = (bend: number, len: number) =>
    lump(new THREE.PlaneGeometry(1, 1, 4, 24), (x, y) => {
      const t = y + 0.5, w = 0.2 * Math.pow(1 - t, 0.55) + 0.004;
      return [x * w + bend * t * t, t * len - 1.15, Math.abs(x) * w * 0.7 + bend * 0.25 * t];
    });
  const blades = [[-0.95, 2.2], [-0.42, 2.5], [0.06, 2.6], [0.5, 2.45], [1, 2.1]].map(([b, l]) => blade(b, l));
  return () => {
    const g = new THREE.Group();
    blades.forEach((b, i) => g.add(put(b, mat, (i - 2) * 0.03, 0, (i % 2) * 0.05)));
    return g;
  };
}

function mateSprig() {
  const one = leafMaker({ teeth: 5, width: 200, top: "#4a8a35", bottom: "#1b4a1d", vein: "rgba(170,205,120,.6)" });
  const stem = new THREE.CylinderGeometry(0.025, 0.035, 1.1, 8);
  const wood = matte("#6b6a35");
  return () => {
    const g = group(put(stem, wood, 0, -0.62, 0));
    for (const [r, y, s] of [[0, 0.62, 0.72], [0.95, -0.02, 0.66], [-0.95, -0.12, 0.66]] as const) {
      const l = one();
      l.scale.setScalar(s);
      l.rotation.z = -r;
      l.position.set(Math.sin(r) * s, y + (r ? Math.cos(r) * s * 0.35 : 0), r ? 0.06 : 0);
      g.add(l);
    }
    return g;
  };
}

/** Flor de cunhã: uma pétala grande em concha, com o centro claro, e duas pequenas na frente. */
function butterflyPea() {
  const tex = paint(512, 512, (c) => {
    c.fillStyle = "#2f3fd0";
    c.fillRect(0, 0, 512, 512);
    const g = c.createRadialGradient(256, 330, 30, 256, 280, 270);
    g.addColorStop(0, "#7d8dff");
    g.addColorStop(0.5, "#4a5cf0");
    g.addColorStop(1, "#3a35c8");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "rgba(20,24,110,.4)";
    for (let i = -9; i <= 9; i++) {
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(256 + i * 3, 440);
      c.quadraticCurveTo(256 + i * 24, 250, 256 + i * 34, 20);
      c.stroke();
    }
    c.filter = "blur(7px)";
    c.fillStyle = "#f7f3df";
    c.beginPath();
    c.ellipse(256, 320, 62, 120, 0, 0, 7);
    c.fill();
    c.fillStyle = "#f3d04a";
    c.beginPath();
    c.ellipse(256, 335, 30, 78, 0, 0, 7);
    c.fill();
  });
  const petal = (sx: number, sy: number, cup: number) => {
    return lump(new THREE.PlaneGeometry(2, 2, 32, 32), (x, y) => {
      // Leva o quadrado para um disco de borda ondulada.
      const u = x * Math.sqrt(1 - (y * y) / 2), v = y * Math.sqrt(1 - (x * x) / 2), r = Math.hypot(u, v), a = Math.atan2(v, u);
      const k = 1 + 0.035 * r * Math.sin(a * 9);
      return [u * k * sx, v * k * sy, cup * r * r + 0.05 * r * r * Math.sin(a * 7 + 1)];
    });
  };
  const big = petal(1, 1.1, 0.34);
  const small = petal(0.24, 0.36, 0.14);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, color: "#c4c4d4", side: THREE.DoubleSide, roughness: 0.75, envMapIntensity: 0.25 });
  const inner = new THREE.MeshPhysicalMaterial({ color: "#6f7ff2", side: THREE.DoubleSide, roughness: 0.75, envMapIntensity: 0.25 });
  const calyx = new THREE.ConeGeometry(0.16, 0.6, 10);
  calyx.rotateX(-Math.PI / 2);
  const green = matte("#5d8a35");
  return () => {
    const l = put(small, inner, -0.16, -0.68, 0.26, 0.4), r = put(small, inner, 0.16, -0.68, 0.26, -0.4);
    return group(put(big, mat), l, r, put(calyx, green, 0, -0.55, -0.12));
  };
}

const MAKERS: Record<Kind, () => () => THREE.Object3D> = {
  limao: () => citrusSlice({ segments: 9, edge: "#f2c81e", pith: "#fbeeb4", light: "#f9df55", dark: "#f0b90c", pale: "rgba(255,250,205,.55)", deep: "rgba(222,166,10,.35)", rind: "#dfa606" }),
  taiti: () => citrusSlice({ segments: 10, edge: "#4f9a2a", pith: "#e6f2bd", light: "#c5e074", dark: "#8dbf38", pale: "rgba(244,255,205,.55)", deep: "rgba(92,146,24,.35)", rind: "#3f8a22" }),
  tangerina: () => citrusSlice({ segments: 11, edge: "#f07a12", pith: "#fde2b4", light: "#ff9a1f", dark: "#ee6400", pale: "rgba(255,206,120,.4)", deep: "rgba(196,64,0,.4)", rind: "#e8650a", tone: "#e0a050" }),
  gengibre: gingerSlice,
  hortela: () => leafMaker({ teeth: 11, width: 232, top: "#57ab3a", bottom: "#1f6b27", vein: "rgba(176,226,132,.8)" }),
  manjericao: () => leafMaker({ teeth: 0, width: 244, top: "#6fc040", bottom: "#2c8230", vein: "rgba(200,240,150,.6)" }),
  hibisco: hibiscusFlower,
  alecrim: rosemary,
  maracuja: passionHalf,
  melancia: melonWedge,
  pitanga: pitangaFruit,
  pimenta: pinkPepper,
  jabuticaba: jabuticabaBunch,
  canela: cinnamon,
  mate: mateSprig,
  cunha: butterflyPea,
  capim: lemongrass,
  coco: coconutHalf,
  gelo: iceCube,
  gota: drop,
};

/** Despensa: cada ingrediente é modelado só na primeira vez em que alguém pede. */
export function createPantry() {
  const ready: Partial<Record<Kind, () => THREE.Object3D>> = {};
  return (kind: Kind) => (ready[kind] ??= MAKERS[kind]())();
}
