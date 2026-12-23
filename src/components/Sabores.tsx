import { useEffect, useRef, useState } from "react";
import { FAMILIES, FLAVORS, PRODUCTS, brl, flavorById, type Family, type FlavorId, type Pack } from "../data";
import { CartProvider, useCart } from "../lib/cart";
import { prefersReduced } from "../lib/hooks";
import type { Stage } from "../scene/stage";
import { FlavorSeal } from "./Art";
import { Carrinho } from "./Compra";
import { Header } from "./Header";
import { Card, Modo } from "./Loja";
import { Rodape } from "./Secoes";

const fromHash = () => FLAVORS.find((f) => f.id === location.hash.slice(1))?.id;

/** Página só dos sabores: a lata em 3D com os onze rótulos e, abaixo, a prateleira completa. */
export function PaginaSabores() {
  const [flavor, setFlavor] = useState<FlavorId>(() => fromHash() ?? "verde");
  const [tone, setTone] = useState<"light" | "dark">("light");
  const [solid, setSolid] = useState(false);
  const ink = flavorById(flavor).ink;

  useEffect(() => {
    const onHash = () => {
      const id = fromHash();
      if (id) setFlavor(id);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let queued = 0;
    const read = () => {
      queued = 0;
      const passed = (id: string) => document.getElementById(id)!.getBoundingClientRect().top <= 34;
      setSolid(passed("prateleira") && !passed("rodape"));
      setTone(passed("rodape") ? "light" : passed("prateleira") ? "dark" : ink === "#ffffff" ? "light" : "dark");
    };
    const on = () => (queued ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [ink]);

  const pick = (id: FlavorId) => {
    setFlavor(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <CartProvider>
      <Header tone={tone} page="sabores" solid={solid} />
      <main>
        <h1 className="sr-only">Os 11 sabores da Brava Botânic</h1>
        <Explorar flavor={flavor} onFlavor={pick} />
        <Prateleira
          onView={(id) => {
            pick(id);
            window.scrollTo({ top: 0 });
          }}
        />
        <Rodape />
      </main>
      <Carrinho />
    </CartProvider>
  );
}

function Explorar({ flavor, onFlavor }: { flavor: FlavorId; onFlavor(id: FlavorId): void }) {
  const wrap = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const grab = useRef<number | null>(null);
  const first = useRef(flavor);
  const [noGl, setNoGl] = useState(false);
  const [pack, setPack] = useState<Pack>(12);
  const [wipe, setWipe] = useState<{ now: FlavorId; from: FlavorId; x: number; y: number }>({ now: flavor, from: flavor, x: 0, y: 0 });
  const { add } = useCart();
  const f = flavorById(flavor);
  const product = PRODUCTS.find((p) => p.id === flavor)!;

  // A cor nova nasce no selo do sabor escolhido, venha a troca do selo, da prateleira ou do endereço.
  if (wipe.now !== flavor) {
    const r = strip.current?.querySelector(`[data-id="${flavor}"]`)?.getBoundingClientRect();
    setWipe({ now: flavor, from: wipe.now, x: r ? r.left + r.width / 2 : 0, y: r ? r.top + r.height / 2 : 0 });
  }

  useEffect(() => {
    let dead = false;
    let io: IntersectionObserver | undefined;
    const el = wrap.current!;
    const onScroll = () => stage.current?.setProgress(1, Math.min(1, Math.max(0, -el.getBoundingClientRect().top / el.offsetHeight)));
    const onResize = () => stage.current?.resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    (async () => {
      await Promise.allSettled([document.fonts.load("40px Gloock", "Bâç"), document.fonts.load('500 40px "Outfit Variable"', "ã")]);
      try {
        const { Stage } = await import("../scene/stage");
        if (dead) return;
        const now = first.current;
        const s = new Stage(canvas.current!, { flavors: [now, ...FLAVORS.map((x) => x.id).filter((id) => id !== now)], reduced: prefersReduced(), hero: false });
        stage.current = s;
        onScroll();
        io = new IntersectionObserver(([e]) => (e.isIntersecting ? s.play() : s.pause()));
        io.observe(el);
        s.start();
      } catch (err) {
        console.warn("Lata 3D indisponível, usando imagem.", err);
        if (!dead) setNoGl(true);
      }
    })();
    return () => {
      dead = true;
      io?.disconnect();
      stage.current?.dispose();
      stage.current = null;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    first.current = flavor;
    stage.current?.setFlavor(flavor);
    // No celular a fila de selos rola de lado: mantém o escolhido à vista, sem mexer na página.
    const s = strip.current!;
    const b = s.querySelector<HTMLElement>(`[data-id="${flavor}"]`)!;
    s.scrollTo({ left: b.offsetLeft - (s.clientWidth - b.offsetWidth) / 2, behavior: prefersReduced() ? "auto" : "smooth" });
  }, [flavor]);

  const step = (by: number) => {
    const next = FLAVORS[(FLAVORS.findIndex((x) => x.id === flavor) + by + FLAVORS.length) % FLAVORS.length].id;
    onFlavor(next);
    return next;
  };
  const onKey = (e: React.KeyboardEvent) => {
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    strip.current!.querySelector<HTMLElement>(`[data-id="${step(by)}"]`)!.focus({ preventScroll: true });
  };

  return (
    <section className="explorar" ref={wrap} style={{ "--ink": f.ink, "--panel": f.panel } as React.CSSProperties} aria-label="Escolha um sabor">
      <div className="explorar-cor" style={{ background: flavorById(wipe.from).panel }}>
        <div key={flavor} className="panel-wipe" style={{ background: f.panel, "--x": `${wipe.x}px`, "--y": `${wipe.y}px` } as React.CSSProperties} />
      </div>
      <canvas ref={canvas} className="palco-canvas" aria-hidden="true" hidden={noGl} />
      {noGl && <img className="palco-fallback" src={product.hover} alt={`Lata ${f.name}`} />}
      {!noGl && (
        <div
          className="explorar-giro"
          aria-hidden="true"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            grab.current = e.clientX;
          }}
          onPointerMove={(e) => {
            if (grab.current === null) return;
            stage.current?.drag((e.clientX - grab.current) * 0.012);
            grab.current = e.clientX;
          }}
          onPointerUp={() => (grab.current = null)}
          onPointerCancel={() => (grab.current = null)}
        />
      )}

      <div className="explorar-texto" key={flavor} aria-live="polite">
        <h2>
          {f.headline.map((l) => <span className="line" key={l}><span>{l}</span></span>)}
        </h2>
        <div className="explorar-ficha">
          <h3>{f.name}</h3>
          <p>{f.note}</p>
          <dl>
            <div><dt>Botânicos</dt><dd>{f.botanicals}</dd></div>
            <div><dt>Vai bem com</dt><dd>{f.pair}</dd></div>
            <div><dt>Por lata</dt><dd>{f.sugar} de açúcar, {f.kcal}</dd></div>
          </dl>
        </div>
      </div>

      <div className="explorar-compra">
        <div className="explorar-packs" role="group" aria-label="Tamanho do pack">
          {([6, 12] as const).map((n) => <button key={n} type="button" aria-pressed={pack === n} onClick={() => setPack(n)}>{n} latas</button>)}
        </div>
        <strong>{brl(product.prices[pack]!)}</strong>
        <button type="button" className="btn explorar-add" aria-label={`Adicionar ${f.name} ao carrinho`} onClick={() => add({ product: flavor, pack, monthly: false })}>Adicionar</button>
        {!noGl && <button type="button" className="explorar-virar" onClick={() => stage.current?.flip()}>Girar a lata</button>}
      </div>

      <div className="explorar-selos" ref={strip} role="group" aria-label="Sabores" onKeyDown={onKey}>
        {FLAVORS.map((x, i) => (
          <button key={x.id} type="button" data-id={x.id} aria-pressed={x.id === flavor} aria-label={x.name} title={x.name} style={{ "--i": i } as React.CSSProperties} onClick={() => onFlavor(x.id)}>
            <FlavorSeal flavor={x} />
          </button>
        ))}
      </div>
    </section>
  );
}

function Prateleira({ onView }: { onView(id: FlavorId): void }) {
  const [family, setFamily] = useState<Family | null>(null);
  const [monthly, setMonthly] = useState(true);
  const inFamily = (id: Family) => FLAVORS.filter((f) => f.family === id).map((f) => f.id as string);
  const list = family ? PRODUCTS.filter((p) => inFamily(family).includes(p.id)) : PRODUCTS;
  return (
    <section className="prateleira" id="prateleira" aria-labelledby="prateleira-titulo">
      <div className="prateleira-topo">
        <h2 id="prateleira-titulo">Onze latas. Leve a sua turma.</h2>
        <Modo monthly={monthly} onChange={setMonthly} />
      </div>
      <div className="familias" role="group" aria-label="Filtrar por tipo de sabor">
        <button type="button" aria-pressed={!family} onClick={() => setFamily(null)}>Todos</button>
        {FAMILIES.map((x) => (
          <button key={x.id} type="button" aria-pressed={family === x.id} onClick={() => setFamily(x.id)}>{x.name} <small>{inFamily(x.id).length}</small></button>
        ))}
      </div>
      <ul className="cards" key={family ?? "todos"}>
        {list.map((p, i) => <Card key={p.id} product={p} monthly={monthly} index={i} onView={p.id === "degustacao" ? undefined : () => onView(p.id as FlavorId)} />)}
      </ul>
    </section>
  );
}
