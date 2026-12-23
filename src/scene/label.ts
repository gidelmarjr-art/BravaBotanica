import * as THREE from "three";
import type { Flavor } from "../data";
import { ART, type Tone } from "./art";

const CREAM = "#fff6df";

export function drawArt(ctx: CanvasRenderingContext2D, flavor: Flavor, cx: number, cy: number, size: number) {
  const tones: Record<Tone, string> = {
    accent: flavor.accent,
    cream: CREAM,
    leaf: flavor.id === "verde" ? "#8fce5a" : "#5fae58",
    leafDark: flavor.canDeep,
    deep: flavor.canDeep,
  };
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 200, size / 200);
  ctx.lineCap = "round";
  for (const s of ART[flavor.id]) {
    const path = new Path2D(s.d);
    if (s.fill) {
      ctx.fillStyle = tones[s.fill];
      ctx.fill(path);
    }
    if (s.stroke) {
      ctx.strokeStyle = tones[s.stroke];
      ctx.lineWidth = s.width ?? 2;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

/** Rótulo completo, enrolado na lata. O centro da frente fica em u = 0.5. */
export function createLabel(flavor: Flavor, width: number, anisotropy: number) {
  const W = 4096;
  const H = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = width / 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(width / W, width / W);

  ctx.fillStyle = flavor.can;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = flavor.canDeep;
  ctx.fillRect(0, H - 190, W, 190);

  const serif = (px: number) => `${px}px Gloock`;
  const sans = (px: number, w = 500) => `${w} ${px}px "Outfit Variable"`;
  const text = (t: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "center") => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(t, x, y);
  };

  // Faixa de texto que dá a volta no ombro da lata.
  const ring = "gás de verdade · zero corante · feito em pequenos lotes · ";
  ctx.font = sans(46, 500);
  const reps = Math.floor(W / ctx.measureText(ring).width);
  const slot = W / reps;
  for (let i = 0; i < reps; i++) text(ring, i * slot, 262, sans(46), CREAM, "left");

  // Frente.
  const cx = W / 2;
  text("Refrigerante botânico", cx, 440, sans(66, 500), CREAM);
  text("Brava", cx, 800, serif(410), CREAM);
  text("Botânic", cx, 990, serif(208), CREAM);

  const ey = 1370;
  ctx.fillStyle = flavor.canDeep;
  ctx.beginPath();
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = i % 2 ? 292 : 330;
    ctx.lineTo(cx + Math.cos(a) * r, ey + Math.sin(a) * r);
  }
  ctx.fill();
  drawArt(ctx, flavor, cx, ey, 520);

  text(flavor.name, cx, 1790, serif(104), CREAM);
  text("355 ml", cx - 640, 1790, sans(58, 600), CREAM);
  text("zero corante", cx + 660, 1790, sans(58, 600), CREAM);

  // Verso: composição e código de barras.
  const drawBack = (ox: number) => {
    text("Só isto aqui dentro", ox, 560, serif(120), CREAM);
    ["Água gaseificada", "Extrato natural", "Suco de limão", "Açúcar de cana"].forEach((t, i) => text(t, ox, 720 + i * 96, sans(66, 400), CREAM));
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.roundRect(ox - 230, 1240, 460, 300, 16);
    ctx.fill();
    ctx.fillStyle = "#111";
    let x = ox - 190;
    let k = 7;
    while (x < ox + 180) {
      k = (k * 31 + 11) % 97;
      const w = 4 + (k % 4) * 4;
      ctx.fillRect(x, 1275, w, 210);
      x += w + 5 + (k % 3) * 4;
    }
    text("Beba bem gelada", ox, 1790, sans(66, 600), CREAM);
  };
  drawBack(0);
  drawBack(W);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/** Mapa de normais com gotas de condensação, gerado uma vez. */
export function createDropletNormals(size = 1024) {
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 128;
    data[i + 1] = 128;
    data[i + 2] = 255;
    data[i + 3] = 255;
  }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let n = 0; n < 1500; n++) {
    const big = rnd() > 0.9;
    const r = big ? 7 + rnd() * 8 : 1.6 + rnd() * 4;
    const stretch = big ? 1 + rnd() * 0.7 : 1;
    const cx = rnd() * size;
    const cy = rnd() * size;
    for (let y = -Math.ceil(r * stretch); y <= r * stretch; y++) {
      for (let x = -Math.ceil(r); x <= r; x++) {
        const nx = x / r;
        const ny = y / (r * stretch);
        const d = nx * nx + ny * ny;
        if (d >= 1) continue;
        const px = (Math.round(cx + x) + size) % size;
        const py = (Math.round(cy + y) + size) % size;
        const o = (py * size + px) * 4;
        const k = 0.85;
        data[o] = 128 + nx * k * 127;
        data[o + 1] = 128 + ny * k * 127;
        data[o + 2] = 128 + Math.sqrt(1 - d * k * k) * 127;
      }
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
