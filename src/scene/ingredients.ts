import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export type Kind = "limao" | "gengibre" | "hortela" | "hibisco" | "gelo" | "gota";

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

function lemonSlice() {
  const face = paint(512, 512, (c) => {
    c.fillStyle = "#f2c81e";
    c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    c.fillStyle = "#fbeeb4";
    c.beginPath();
    c.arc(0, 0, 238, 0, 7);
    c.fill();
    for (let i = 0; i < 9; i++) {
      c.save();
      c.rotate((i / 9) * Math.PI * 2);
      c.beginPath();
      c.moveTo(18, 0);
      c.lineTo(196, -62);
      c.quadraticCurveTo(226, 0, 196, 62);
      c.closePath();
      const g = c.createRadialGradient(0, 0, 20, 0, 0, 220);
      g.addColorStop(0, "#f9df55");
      g.addColorStop(1, "#f0b90c");
      c.fillStyle = g;
      c.fill();
      c.clip();
      for (let k = 0; k < 46; k++) {
        const a = (rnd() - 0.5) * 0.62;
        const r = 40 + rnd() * 160;
        c.strokeStyle = rnd() > 0.5 ? "rgba(255,250,205,.55)" : "rgba(222,166,10,.35)";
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
  const faceMat = new THREE.MeshPhysicalMaterial({ map: face, color: "#d2c8b4", roughness: 0.5, clearcoat: 0.15, clearcoatRoughness: 0.3, envMapIntensity: 0.35 });
  const rind = new THREE.MeshPhysicalMaterial({ color: "#dfa606", roughness: 0.42, clearcoat: 0.4 });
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

function mintLeaf() {
  const shape = (c: CanvasRenderingContext2D) => {
    c.beginPath();
    c.moveTo(256, 1010);
    const n = 13;
    for (const side of [1, -1]) {
      for (let i = 0; i <= n; i++) {
        const t = side === 1 ? i / n : 1 - i / n;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * 232;
        const y = 1010 - t * 996;
        c.lineTo(256 + side * w, y + 16);
        c.lineTo(256 + side * (w + (t > 0.03 && t < 0.97 ? 11 : 0)), y);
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
    g.addColorStop(0, "#57ab3a");
    g.addColorStop(1, "#1f6b27");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = rnd() > 0.5 ? "rgba(150,214,96,.13)" : "rgba(8,60,20,.14)";
      c.beginPath();
      c.arc(rnd() * 512, rnd() * 1024, 8 + rnd() * 26, 0, 7);
      c.fill();
    }
    veins(c, "rgba(176,226,132,.8)", 0.7);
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

export function createPantry(): Record<Kind, () => THREE.Object3D> {
  return { limao: lemonSlice(), gengibre: gingerSlice(), hortela: mintLeaf(), hibisco: hibiscusFlower(), gelo: iceCube(), gota: drop() };
}
