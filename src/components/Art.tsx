import { useId } from "react";
import type { FaqIcon, Flavor } from "../data";
import { ART, type Tone } from "../scene/art";

export function FlavorSeal({ flavor }: { flavor: Flavor }) {
  const id = useId();
  const tones: Record<Tone, string> = {
    accent: flavor.accent,
    cream: "#fff6df",
    leaf: flavor.id === "verde" ? "#8fce5a" : "#5fae58",
    leafDark: flavor.canDeep,
    deep: flavor.canDeep,
  };
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <path id={id} d="M100 100m-75 0a75 75 0 1 1 150 0a75 75 0 1 1-150 0" />
      </defs>
      <circle cx="100" cy="100" r="99" fill={flavor.canDeep} />
      <circle cx="100" cy="100" r="62" fill={flavor.can} />
      <text fill="#fff6df" fontSize="19" fontWeight="600">
        <textPath href={`#${id}`} textLength="464">{`${flavor.name} · ${flavor.name} · `}</textPath>
      </text>
      <g transform="translate(48 46) scale(.52)" strokeLinecap="round">
        {ART[flavor.id].map((s, i) => (
          <path key={i} d={s.d} fill={s.fill ? tones[s.fill] : "none"} stroke={s.stroke ? tones[s.stroke] : "none"} strokeWidth={s.width} />
        ))}
      </g>
    </svg>
  );
}

export function BrandSeal() {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="Brava Botânic, feito em pequenos lotes">
      <defs>
        <path id="selo-marca" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" />
      </defs>
      <circle cx="100" cy="100" r="99" fill="#f6d63c" />
      <circle cx="100" cy="100" r="63" fill="#0c2a1a" />
      <text fill="#0c2a1a" fontSize="18.500" fontWeight="600">
        <textPath href="#selo-marca" textLength="470">Brava Botânic · Feito em pequenos lotes · </textPath>
      </text>
      <g transform="translate(43 41) scale(.57)" strokeLinecap="round">
        {ART.verde.map((s, i) => {
          const c = { accent: "#f6d63c", cream: "#fff6df", leaf: "#6fb54a", leafDark: "#0c2a1a", deep: "#0c2a1a" };
          return <path key={i} d={s.d} fill={s.fill ? c[s.fill] : "none"} stroke={s.stroke ? c[s.stroke] : "none"} strokeWidth={s.width} />;
        })}
      </g>
    </svg>
  );
}

const ICONS: Record<FaqIcon, { bg: string; body: React.ReactNode }> = {
  entrega: {
    bg: "#f6d63c",
    body: (
      <>
        <path d="M16 34 40 24l24 10v24L40 69 16 58z" fill="#cf6a0c" />
        <path d="M16 34 40 44l24-10v24L40 69 16 58z" fill="#a34d04" />
        <path d="M40 44v25L16 58V34z" fill="#cf6a0c" />
        <path d="m28 29 24 10v9l-6 2v-8L22 31.500z" fill="#fff6df" />
      </>
    ),
  },
  gelo: {
    bg: "#bfe3e0",
    body: (
      <>
        <rect x="19" y="33" width="30" height="30" rx="6" fill="#fff" transform="rotate(-12 34 48)" />
        <rect x="37" y="20" width="23" height="23" rx="5" fill="#5fb0ad" transform="rotate(16 48 31)" />
        <path d="M27 44l9-2M44 28l7 2" stroke="#0c2a1a" strokeWidth="2.500" strokeLinecap="round" />
      </>
    ),
  },
  folha: {
    bg: "#1d7c3c",
    body: (
      <>
        <circle cx="35" cy="46" r="19" fill="#f6d63c" />
        <circle cx="35" cy="46" r="15" fill="#fff6df" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path key={a} d="M35 44 30 33q5-4 10 0z" fill="#f6d63c" transform={`rotate(${a} 35 46)`} />
        ))}
        <path d="M46 32q2-17 21-17 0 18-21 17z" fill="#8fce5a" />
      </>
    ),
  },
  ciclo: {
    bg: "#7d2370",
    body: (
      <>
        <path d="M57 32a20 20 0 1 0 3 13" fill="none" stroke="#ff9db4" strokeWidth="6" strokeLinecap="round" />
        <path d="m63 20-2 17-14-8z" fill="#ff9db4" />
        <rect x="33" y="31" width="15" height="25" rx="4" fill="#fff6df" />
        <path d="M33 39h15v9H33z" fill="#f0a01c" />
      </>
    ),
  },
  bar: {
    bg: "#f0a01c",
    body: (
      <>
        <path d="M20 36h40v27H20z" fill="#fff6df" />
        <path d="M17 22h46l4 14H13z" fill="#7d2370" />
        <path d="M26.200 22h9.200l-1 14H23.600zM44.600 22h9.200l2.600 14H45.600z" fill="#fff6df" />
        <path d="M26 44h11v19H26z" fill="#0c2a1a" />
        <path d="M43 44h11v9H43z" fill="#5fb0ad" />
      </>
    ),
  },
};

export function FaqArt({ icon }: { icon: FaqIcon }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="40" fill={ICONS[icon].bg} />
      {ICONS[icon].body}
    </svg>
  );
}
