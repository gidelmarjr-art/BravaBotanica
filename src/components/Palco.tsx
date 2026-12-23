import { useEffect, useRef, useState } from "react";
import { CLASSICS, FLAVORS, flavorById, flavorsUrl, type FlavorId } from "../data";
import { prefersReduced } from "../lib/hooks";
import type { Stage } from "../scene/stage";
import { FlavorSeal } from "./Art";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

interface Props {
  flavor: FlavorId;
  onFlavor(id: FlavorId): void;
  onProgress(step: number): void;
  ready: boolean;
}

/** Seções 1 e 2: um único palco preso à tela, com a lata 3D atravessando do hero para os sabores. */
export function Palco({ flavor, onFlavor, onProgress, ready }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const [inFlavors, setInFlavors] = useState(false);
  const [noGl, setNoGl] = useState(false);
  const [wipe, setWipe] = useState<{ from: FlavorId; x: number; y: number }>({ from: flavor, x: 20, y: 40 });
  const f = flavorById(flavor);

  useEffect(() => {
    let dead = false;
    let io: IntersectionObserver | undefined;
    let queued = 0;
    const el = wrap.current!;

    const read = () => {
      queued = 0;
      const vh = window.innerHeight;
      const y = -el.getBoundingClientRect().top;
      const p = clamp(y / (vh * 1.5));
      const exit = clamp((y - (el.offsetHeight - 2 * vh)) / vh);
      stage.current?.setProgress(p, exit);
      const rise = clamp((p - 0.04) / 0.74);
      el.style.setProperty("--rise", String(rise));
      el.style.setProperty("--fade", String(clamp((p - 0.03) / 0.3)));
      el.dataset.covered = rise > 0.95 ? "1" : "0";
      setInFlavors(p > 0.62);
    };
    const onScroll = () => (queued ||= requestAnimationFrame(read));
    const onResize = () => {
      stage.current?.resize();
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    read();

    (async () => {
      const bg = new Image();
      bg.src = "/img/mata.webp";
      await Promise.allSettled([bg.decode(), document.fonts.load("40px Gloock", "Bâç"), document.fonts.load('500 40px "Outfit Variable"', "ã")]);
      if (dead) return;
      onProgress(1);
      try {
        const { Stage } = await import("../scene/stage");
        if (dead) return;
        onProgress(2);
        // Deixa o contador pintar antes do trabalho pesado de texturas.
        await new Promise((r) => setTimeout(r, 40));
        if (dead) return;
        const s = new Stage(canvas.current!, { flavors: CLASSICS.map((x) => x.id), reduced: prefersReduced(), hero: true });
        stage.current = s;
        read();
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.play() : s.pause()));
        io.observe(el);
      } catch (err) {
        console.warn("Lata 3D indisponível, usando imagem.", err);
        setNoGl(true);
      }
      onProgress(3);
    })();

    return () => {
      dead = true;
      cancelAnimationFrame(queued);
      io?.disconnect();
      stage.current?.dispose();
      stage.current = null;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [onProgress]);

  useEffect(() => {
    if (ready) stage.current?.start();
  }, [ready]);
  useEffect(() => stage.current?.setFlavor(flavor), [flavor, ready]);

  const pick = (id: FlavorId, e: React.MouseEvent<HTMLButtonElement>) => {
    if (id === flavor) return;
    const r = e.currentTarget.getBoundingClientRect();
    setWipe({ from: flavor, x: r.left + r.width / 2, y: r.top + r.height / 2 });
    onFlavor(id);
  };

  return (
    <div className="palco" id="palco" ref={wrap} data-covered="0">
      <span className="anchor" id="topo" />
      <span className="anchor anchor-sabores" id="sabores" />
      <div className="palco-stage" style={{ "--ink": f.ink } as React.CSSProperties}>
        <img className="palco-bg" src="/img/mata.webp" alt="" />

        <section className="hero" data-ready={ready} aria-labelledby="hero-title" inert={inFlavors}>
          <h1 id="hero-title" className="hero-mark">
            <span className="line"><span>Brava</span></span>
            <span className="line"><span>Botânic</span></span>
          </h1>
        </section>

        <div className="panel" style={{ background: flavorById(wipe.from).panel }}>
          <div key={flavor} className="panel-wipe" style={{ background: f.panel, "--x": `${wipe.x}px`, "--y": `${wipe.y}px` } as React.CSSProperties} />
        </div>

        <canvas ref={canvas} className="palco-canvas" aria-hidden="true" hidden={noGl} />
        {noGl && <img className="palco-fallback" src={`/img/hover-${flavor}.webp`} alt={`Lata ${f.name}`} />}

        <div className="hero-foot" data-ready={ready} inert={inFlavors}>
          <p>Refrigerante botânico artesanal. Ingrediente de verdade, zero artifício.</p>
          <a className="btn btn-light" href="#loja">Comprar em pack</a>
        </div>

        <section className="flavors" data-in={inFlavors} aria-labelledby="flavor-title" inert={!inFlavors}>
          <div className="flavors-top">
            <h2 id="flavor-title" key={`t-${flavor}`}>
              {f.headline.map((l) => (
                <span className="line" key={l}><span>{l}</span></span>
              ))}
            </h2>
            <div className="seals" role="group" aria-label="Escolha o sabor">
              {CLASSICS.map((x) => (
                <button key={x.id} type="button" className="seal" aria-pressed={x.id === flavor} aria-label={x.name} onClick={(e) => pick(x.id, e)}>
                  <FlavorSeal flavor={x} />
                </button>
              ))}
              <a className="seal seal-mais" href={flavorsUrl(flavor)} aria-label={`Ver a página com os ${FLAVORS.length} sabores`}>
                <span><b>+{FLAVORS.length - CLASSICS.length}</b>sabores</span>
              </a>
            </div>
          </div>
          <div className="specs" key={`s-${flavor}`} aria-live="polite">
            <div className="specs-main">
              <h3>{f.name}</h3>
              <p>{f.note}</p>
            </div>
            <dl>
              <div><dt>Botânicos</dt><dd>{f.botanicals}</dd></div>
              <div><dt>Açúcar por lata</dt><dd>{f.sugar}</dd></div>
              <div><dt>Energia por lata</dt><dd>{f.kcal}</dd></div>
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
