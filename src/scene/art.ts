import type { FlavorId } from "../data";

/**
 * Ilustrações botânicas em caixa 200×200, descritas como caminhos.
 * A mesma arte é usada no rótulo da lata (canvas) e nos selos (SVG).
 */
export type Tone = "accent" | "cream" | "leaf" | "leafDark" | "deep";
export interface Shape {
  d: string;
  fill?: Tone;
  stroke?: Tone;
  width?: number;
}

const f = (n: number) => n.toFixed(2);
const rad = (deg: number) => (deg * Math.PI) / 180;

const circle = (x: number, y: number, r: number) =>
  `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

const at = (x: number, y: number, deg: number) => (px: number, py: number) => {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return `${f(x + px * c - py * s)} ${f(y + px * s + py * c)}`;
};

const leaf = (x: number, y: number, len: number, w: number, deg: number): Shape[] => {
  const p = at(x, y, deg);
  const shapes: Shape[] = [
    { d: `M${p(0, 0)}C${p(len * 0.2, -w)} ${p(len * 0.7, -w)} ${p(len, 0)}C${p(len * 0.7, w)} ${p(len * 0.2, w)} ${p(0, 0)}z`, fill: "leaf" },
    { d: `M${p(0, 0)}L${p(len * 0.88, 0)}`, stroke: "leafDark", width: 2.4 },
  ];
  for (const t of [0.28, 0.46, 0.64]) {
    shapes.push({ d: `M${p(len * t, 0)}L${p(len * (t + 0.14), -w * 0.5)}M${p(len * t, 0)}L${p(len * (t + 0.14), w * 0.5)}`, stroke: "leafDark", width: 1.8 });
  }
  return shapes;
};

const capsule = (x1: number, y1: number, x2: number, y2: number, r: number) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const p = at(x1, y1, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  return `M${p(0, -r)}L${p(len, -r)}A${r} ${r} 0 0 1 ${p(len, r)}L${p(0, r)}A${r} ${r} 0 0 1 ${p(0, -r)}z`;
};

const lemon = (): Shape[] => {
  const cx = 100;
  const cy = 104;
  const out: Shape[] = [
    ...leaf(136, 62, 62, 20, -38),
    ...leaf(62, 60, 56, 18, -140),
    { d: circle(cx, cy, 64), fill: "accent" },
    { d: circle(cx, cy, 56), fill: "cream" },
  ];
  for (let i = 0; i < 9; i++) {
    const p = at(cx, cy, i * 40);
    out.push({ d: `M${p(8, 0)}L${p(46, -13)}Q${p(53, 0)} ${p(46, 13)}z`, fill: "accent" });
  }
  return out;
};

const ginger = (): Shape[] => {
  const limbs: [number, number, number, number, number][] = [
    [40, 134, 118, 116, 25],
    [112, 118, 160, 130, 21],
    [70, 122, 58, 76, 17],
    [116, 112, 138, 66, 19],
    [138, 74, 164, 62, 14],
  ];
  return [
    ...leaf(132, 50, 56, 15, -62),
    ...leaf(120, 54, 50, 14, -128),
    ...limbs.map((l) => ({ d: capsule(...l), fill: "accent" as const })),
    { d: circle(58, 74, 11), fill: "cream" },
    { d: circle(166, 62, 9), fill: "cream" },
    { d: circle(163, 131, 14), fill: "cream" },
    { d: "M40 112Q50 134 44 156M66 116Q76 132 72 152M94 106Q104 124 98 142M122 100Q134 120 126 140", stroke: "deep", width: 2.6 },
    { d: "M48 96Q58 90 72 95M122 84Q134 82 148 90", stroke: "deep", width: 2.2 },
  ];
};

const hibiscus = (): Shape[] => {
  const cx = 98;
  const cy = 104;
  const out: Shape[] = [...leaf(140, 140, 54, 17, 28), ...leaf(56, 142, 52, 17, 152)];
  for (let i = 0; i < 5; i++) {
    const p = at(cx, cy, -90 + i * 72);
    out.push({
      d: `M${p(4, 0)}C${p(18, -34)} ${p(52, -46)} ${p(70, -24)}Q${p(80, -12)} ${p(74, 0)}Q${p(82, 14)} ${p(68, 25)}C${p(50, 44)} ${p(18, 32)} ${p(4, 0)}z`,
      fill: "accent",
    });
    out.push({ d: `M${p(16, 0)}L${p(52, 0)}M${p(18, -5)}L${p(46, -17)}M${p(18, 5)}L${p(46, 17)}`, stroke: "deep", width: 2 });
  }
  out.push({ d: circle(cx, cy, 13), fill: "deep" });
  out.push({ d: `M${cx} ${cy}Q118 84 150 74`, stroke: "cream", width: 6 });
  for (const [x, y] of [[150, 74], [141, 68], [143, 83], [131, 73], [134, 87]] as const) out.push({ d: circle(x, y, 5), fill: "cream" });
  return out;
};

export const ART: Record<FlavorId, Shape[]> = { verde: lemon(), ambar: ginger(), hibisco: hibiscus() };
