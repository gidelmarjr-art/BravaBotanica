import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flavorById, type FlavorId } from "../data";
import { prefersReduced } from "../lib/hooks";
import { FlavorSeal } from "./Art";

const GOMOS = 6;
/** Selos que estouram em volta da logo: distância do centro, em % da tela, e o giro final. */
const SELOS: [FlavorId, number, number, number][] = [
  ["tangerina", -35, -31, -14],
  ["cunha", 35, -31, 12],
  ["pitanga", -35, 35, 10],
  ["maracuja", 35, 35, -12],
  ["hibisco", 0, -40, 8],
  ["verde", 0, 40, -8],
];
const VOA = "cubic-bezier(0.76, 0, 0.24, 1)";
const SAI = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Em milissegundos, a partir dos 100%. */
const T = { nome: 160, estouro: 380, saida: 1900 };

/** Quem chega por um link como /#loja, ou volta da página de sabores, vê só o carregamento. */
const semLogo = () => !!location.hash || (!!document.referrer && new URL(document.referrer).origin === location.origin);

/**
 * Tela de entrada. O contador acompanha o carregamento real da mata, das fontes e da lata, e enche os gomos do limão.
 * Em 100%, o número dá lugar ao nome, os selos estouram em volta e o nome voa para o cabeçalho. Qualquer gesto adianta a cena.
 */
export function Entrada({ step, onDone }: { step: number; onDone(): void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  const target = [12, 45, 70, 100][step];
  const cheio = n >= 100;

  useLayoutEffect(() => {
    document.documentElement.dataset.entrada = "";
    return () => { delete document.documentElement.dataset.entrada; };
  }, []);

  useEffect(() => {
    if (n >= target) return;
    const t = setTimeout(() => setN((v) => Math.min(target, v + 3)), 16);
    return () => clearTimeout(t);
  }, [n, target]);

  useEffect(() => {
    if (!cheio) return;
    const el = caixa.current!;
    const um = (s: string) => el.querySelector<HTMLElement>(s)!;
    const cenas: Animation[] = [];
    let acabou = false;
    let pressa = false;
    const anima = (alvo: Element, quadros: Keyframe[], opcoes: KeyframeAnimationOptions) => {
      const a = alvo.animate(quadros, { fill: "both", ...opcoes });
      if (pressa) a.updatePlaybackRate(4);
      cenas.push(a);
      return a;
    };
    const fim = () => {
      if (acabou) return;
      acabou = true;
      delete document.documentElement.dataset.entrada;
      setGone(true);
    };
    const selos = [...el.querySelectorAll<HTMLElement>(".entrada-selo")];
    const lugar = (i: number, k = 1) => `translate(${(SELOS[i][1] / 100) * el.clientWidth * k}px, ${(SELOS[i][2] / 100) * el.clientHeight * k}px)`;

    const sair = () => {
      if (acabou) return;
      onDone();
      const nome = um(".entrada-nome");
      const de = nome.getBoundingClientRect();
      const logo = document.querySelector(".header-logo")!;
      const ate = logo.getBoundingClientRect();
      um(".entrada-conta").style.visibility = "hidden";
      um(".entrada-troca").style.overflow = "visible";
      selos.forEach((s, i) => anima(s, [{ transform: `${lugar(i)} rotate(${SELOS[i][3] * 1.8}deg)`, opacity: 1 }, { transform: `${lugar(i, 2.3)} rotate(${SELOS[i][3] * 9}deg)`, opacity: 1 }], { duration: 700, delay: i * 25, easing: VOA }));
      anima(um(".entrada-limao"), [{ transform: "none" }, { transform: "scale(0) rotate(220deg)" }], { duration: 520, easing: VOA });
      anima(um(".entrada-fundo"), [{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 950, easing: VOA });
      anima(nome, [{ transform: "none", color: "#fff6df" }, {
        transform: `translate(${ate.left + ate.width / 2 - de.left - de.width / 2}px, ${ate.top + ate.height / 2 - de.top - de.height / 2}px) scale(${ate.width / de.width})`,
        color: getComputedStyle(logo).color,
      }], { duration: 950, easing: VOA }).finished.then(fim, () => {});
    };

    if (prefersReduced()) {
      onDone();
      fim();
      return;
    }
    if (semLogo()) {
      onDone();
      anima(el, [{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 900, easing: VOA }).finished.then(fim, () => {});
    } else {
      anima(um(".entrada-conta"), [{ transform: "none" }, { transform: "translateY(-115%)" }], { duration: 460, easing: VOA });
      anima(um(".entrada-nome"), [{ transform: "translateY(115%)", visibility: "visible" }, { transform: "none", visibility: "visible" }], { duration: 850, delay: T.nome, easing: SAI });
      anima(um(".entrada-aviso"), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      anima(um(".entrada-limao"), [{ transform: "none" }, { transform: "scale(0.86) rotate(-20deg)", offset: 0.22 }, { transform: "scale(1.14) rotate(200deg)", offset: 0.6 }, { transform: "scale(1) rotate(360deg)" }], { duration: 1000, easing: "ease-in-out" });
      selos.forEach((s, i) => {
        const g = SELOS[i][3];
        // Estoura até o lugar e continua girando devagar, para a cena não congelar.
        anima(s, [
          { transform: "scale(0.1) rotate(0deg)", opacity: 0, easing: "cubic-bezier(0.2, 1.35, 0.4, 1)" },
          { opacity: 1, offset: 0.1 },
          { transform: `${lugar(i)} rotate(${g}deg)`, opacity: 1, offset: 0.48, easing: "linear" },
          { transform: `${lugar(i)} rotate(${g * 1.8}deg)`, opacity: 1 },
        ], { duration: T.saida - T.estouro - i * 40, delay: T.estouro + i * 40 });
      });
      anima(el, [{ opacity: 1 }, { opacity: 1 }], { duration: T.saida }).finished.then(sair, () => {});
    }

    const adianta = () => {
      if (pressa) return;
      pressa = true;
      cenas.forEach((a) => a.playState === "running" && a.updatePlaybackRate(4));
    };
    const gestos = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    gestos.forEach((g) => addEventListener(g, adianta, { passive: true }));
    return () => {
      acabou = true;
      gestos.forEach((g) => removeEventListener(g, adianta));
      cenas.forEach((a) => a.cancel());
    };
  }, [cheio, onDone]);

  if (gone) return null;
  return (
    <div className="entrada" ref={caixa} role="progressbar" aria-label="Carregando a página" aria-valuemin={0} aria-valuemax={100} aria-valuenow={n}>
      <div className="entrada-fundo" />
      {SELOS.map(([id]) => <div className="entrada-selo" key={id}><FlavorSeal flavor={flavorById(id)} /></div>)}
      <div className="entrada-centro" aria-hidden="true">
        <div className="entrada-limao">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="31" fill="#f4d43a" />
            <circle cx="32" cy="32" r="26.500" fill="#fffbe8" />
            {Array.from({ length: GOMOS }, (_, i) => (
              <g key={i} transform={`rotate(${i * 60} 32 32)`}>
                <path className="gomo" data-cheio={n >= ((i + 1) * 100) / GOMOS - 1} d="M32 29 23.500 11.500a22.500 22.500 0 0 1 17 0z" fill="#f4d43a" />
              </g>
            ))}
          </svg>
        </div>
        <div className="entrada-troca">
          <span className="entrada-conta">{n}%</span>
          <span className="entrada-nome">Brava Botânic</span>
        </div>
        <p className="entrada-aviso">Gelando a sua lata</p>
      </div>
    </div>
  );
}
