import type { Flavor, FlavorId } from "../data";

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

export const CREAM = "#fff6df";
/** Cores da ilustração de um sabor, iguais no rótulo e no selo. */
export const tonesOf = (flavor: Flavor): Record<Tone, string> => ({
  accent: flavor.accent,
  cream: CREAM,
  leaf: flavor.id === "verde" ? "#8fce5a" : "#5fae58",
  leafDark: flavor.canDeep,
  deep: flavor.canDeep,
});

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

const citrus = (segments: number, leaves: Shape[]): Shape[] => {
  const cx = 100;
  const cy = 104;
  const out: Shape[] = [
    ...leaves,
    { d: circle(cx, cy, 64), fill: "accent" },
    { d: circle(cx, cy, 56), fill: "cream" },
  ];
  const w = 117 / segments;
  for (let i = 0; i < segments; i++) {
    const p = at(cx, cy, (i * 360) / segments);
    out.push({ d: `M${p(8, 0)}L${p(46, -w)}Q${p(53, 0)} ${p(46, w)}z`, fill: "accent" });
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

/** Ramo de alecrim: um talo com folhas finas dos dois lados. */
const sprig = (x: number, y: number, len: number, deg: number): Shape[] => {
  const p = at(x, y, deg);
  let d = "";
  for (let i = 1; i < 9; i++) {
    const t = (len * i) / 9;
    d += `M${p(t, 0)}L${p(t + 11, -13)}M${p(t, 0)}L${p(t + 11, 13)}`;
  }
  return [{ d: `M${p(0, 0)}L${p(len, 0)}${d}`, stroke: "leaf", width: 5 }];
};

const passionfruit = (): Shape[] => {
  const cx = 100;
  const cy = 106;
  const out: Shape[] = [
    ...leaf(134, 60, 58, 22, -34),
    ...leaf(66, 60, 58, 22, -146),
    { d: circle(cx, cy, 65), fill: "accent" },
    { d: circle(cx, cy, 56), fill: "cream" },
    { d: circle(cx, cy, 45), fill: "accent" },
  ];
  for (const [n, r] of [[11, 33], [6, 17], [1, 0]] as const)
    for (let i = 0; i < n; i++) {
      const p = at(cx, cy, (i * 360) / n + r);
      out.push({ d: `M${p(r - 6, 0)}Q${p(r, -7)} ${p(r + 7, 0)}Q${p(r, 7)} ${p(r - 6, 0)}z`, fill: "deep" });
    }
  return out;
};

const watermelon = (): Shape[] => {
  const seeds = [[100, 74], [82, 98], [116, 100], [66, 122], [98, 124], [130, 122]] as const;
  return [
    ...leaf(128, 48, 56, 18, -30),
    { d: "M100 26L176 134Q100 192 24 134z", fill: "leaf" },
    { d: "M100 26L168 124Q100 176 32 124z", fill: "cream" },
    { d: "M100 26L161 114Q100 160 39 114z", fill: "accent" },
    ...seeds.map(([x, y]) => ({ d: `M${x} ${y - 8}Q${x + 7} ${y + 3} ${x} ${y + 6}Q${x - 7} ${y + 3} ${x} ${y - 8}z`, fill: "deep" as const })),
  ];
};

const pitanga = (): Shape[] => {
  const fruit = (x: number, y: number, r: number): Shape[] => [
    { d: `M${x} ${y - r * 0.8}C${x + r * 0.7} ${y - r * 1.15} ${x + r * 1.25} ${y - r * 0.4} ${x + r} ${y + r * 0.25}C${x + r * 0.8} ${y + r * 0.85} ${x + r * 0.3} ${y + r} ${x} ${y + r * 0.85}C${x - r * 0.3} ${y + r} ${x - r * 0.8} ${y + r * 0.85} ${x - r} ${y + r * 0.25}C${x - r * 1.25} ${y - r * 0.4} ${x - r * 0.7} ${y - r * 1.15} ${x} ${y - r * 0.8}z`, fill: "accent" },
    { d: `M${x} ${y - r * 0.76}V${y + r * 0.82}M${x - r * 0.16} ${y - r * 0.8}Q${x - r * 0.95} ${y} ${x - r * 0.3} ${y + r * 0.86}M${x + r * 0.16} ${y - r * 0.8}Q${x + r * 0.95} ${y} ${x + r * 0.3} ${y + r * 0.86}`, stroke: "deep", width: 2.6 },
    { d: `M${x - r * 0.74} ${y - r * 0.3}Q${x - r * 0.72} ${y - r * 0.6} ${x - r * 0.46} ${y - r * 0.72}`, stroke: "cream", width: 5 },
  ];
  return [
    { d: "M112 36Q78 58 70 92M112 36Q136 66 138 104", stroke: "leaf", width: 5 },
    ...leaf(112, 38, 66, 21, -8),
    ...leaf(110, 38, 58, 19, 196),
    ...fruit(66, 122, 38),
    ...fruit(140, 134, 34),
  ];
};

const jabuticaba = (): Shape[] => {
  const berries = [[70, 88, 27], [122, 80, 29], [48, 134, 25], [98, 132, 30], [148, 128, 27]] as const;
  return [
    ...leaf(98, 52, 62, 19, -28),
    ...leaf(94, 52, 58, 18, -154),
    ...berries.flatMap(([x, y, r]): Shape[] => [
      { d: circle(x, y, r + 3), fill: "deep" },
      { d: circle(x, y, r), fill: "accent" },
      { d: `M${x - r * 0.6} ${y - r * 0.1}Q${x - r * 0.55} ${y - r * 0.55} ${x - r * 0.1} ${y - r * 0.62}`, stroke: "cream", width: 5 },
      { d: `M${x + r * 0.2} ${y + r * 0.42}l6 6m0-6l-6 6`, stroke: "deep", width: 2.6 },
    ]),
  ];
};

const mate = (): Shape[] => [
  { d: "M100 182Q104 110 100 44", stroke: "leaf", width: 5 },
  ...leaf(100, 58, 48, 18, -90),
  ...leaf(101, 98, 74, 21, -38),
  ...leaf(101, 98, 74, 21, -142),
  ...leaf(102, 140, 76, 21, -22),
  ...leaf(102, 140, 76, 21, -158),
  ...([[112, 120], [89, 124], [112, 158], [91, 162], [101, 78]] as const).map(([x, y]) => ({ d: circle(x, y, 9), fill: "accent" as const })),
];

const cunha = (): Shape[] => [
  ...leaf(140, 142, 50, 18, 26),
  ...leaf(60, 142, 50, 18, 154),
  { d: "M100 172C60 168 20 122 30 78C36 44 72 26 100 40C128 26 164 44 170 78C180 122 140 168 100 172z", fill: "accent" },
  { d: "M100 164Q62 130 52 78M100 164Q78 120 78 54M100 164Q122 120 122 54M100 164Q138 130 148 78", stroke: "deep", width: 2.2 },
  { d: "M100 164C76 146 76 104 100 82C124 104 124 146 100 164z", fill: "cream" },
  { d: "M100 164C88 150 88 126 100 112C112 126 112 150 100 164z", fill: "deep" },
];

const coconut = (): Shape[] => [
  ...leaf(120, 52, 66, 15, -34),
  ...leaf(112, 48, 60, 14, -72),
  ...leaf(80, 52, 66, 15, -146),
  { d: circle(100, 112, 66), fill: "accent" },
  { d: circle(100, 112, 55), fill: "cream" },
  { d: circle(100, 116, 35), fill: "accent" },
  { d: "M72 104Q84 84 108 84", stroke: "cream", width: 5 },
  { d: "M40 92L48 96M37 116L46 116M44 138L52 134M160 92L152 96M163 116L154 116M156 138L148 134M100 178V170M76 173L79 165M124 173L121 165", stroke: "deep", width: 3 },
];

export const ART: Record<FlavorId, Shape[]> = {
  verde: citrus(9, [...leaf(136, 62, 62, 20, -38), ...leaf(62, 60, 56, 18, -140)]),
  ambar: ginger(),
  hibisco: hibiscus(),
  tangerina: citrus(11, [...sprig(120, 66, 78, -48), ...sprig(80, 66, 78, -132)]),
  maracuja: passionfruit(),
  melancia: watermelon(),
  pitanga: pitanga(),
  jabuticaba: jabuticaba(),
  mate: mate(),
  cunha: cunha(),
  coco: coconut(),
};
