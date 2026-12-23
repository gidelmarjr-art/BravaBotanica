import { useState } from "react";
import { FAQ, FORMULA, LINKS, REVIEWS, flavorsUrl } from "../data";
import { useReveal, useStickyTop } from "../lib/hooks";
import { BrandSeal, FaqArt } from "./Art";

const two = (n: number) => String(n).padStart(2, "0");

export function Formula() {
  const stick = useStickyTop<HTMLElement>();
  const [ref, seen] = useReveal<HTMLDivElement>(0.25);
  return (
    <>
      <span className="anchor-flow" id="formula" />
      <section className="layer formula" ref={stick} aria-labelledby="formula-title">
        <div className="formula-photo">
          <img src="/img/copo.webp" alt="Refrigerante âmbar servido da lata em um copo com gelo, com gás subindo" loading="lazy" />
        </div>
        <div className="formula-body" ref={ref} data-in={seen}>
          <h2 id="formula-title">Tudo no rótulo. Nada escondido.</h2>
          <ol>
            {FORMULA.map((it, i) => (
              <li key={it.title} style={{ "--i": i } as React.CSSProperties}>
                <span aria-hidden="true">{two(i + 1)}.</span>
                <div>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

export function Manifesto() {
  const stick = useStickyTop<HTMLElement>();
  const [ref, seen] = useReveal<HTMLHeadingElement>(0.2);
  return (
    <>
      <span className="anchor-flow" id="manifesto" />
      <section className="layer manifesto" ref={stick}>
        <h2 ref={ref} data-in={seen}>
          {[["Gás de", "verdade."], ["Sabor", "bruto."]].map((pair) => (
            <span className="pair" key={pair[0]}>
              {pair.map((l) => <span className="line" key={l}><span>{l} </span></span>)}
            </span>
          ))}
        </h2>
      </section>
    </>
  );
}

export function Avaliacoes() {
  const stick = useStickyTop<HTMLElement>();
  const [now, setNow] = useState(0);
  const r = REVIEWS[now];
  return (
    <>
      <span className="anchor-flow" id="avaliacoes" />
      <section className="layer reviews" ref={stick} aria-labelledby="reviews-title">
        {REVIEWS.map((x, i) => (
          <img key={x.image} src={x.image} alt={i === now ? x.alt : ""} aria-hidden={i !== now} data-on={i === now} loading="lazy" style={{ "--focus": x.focus } as React.CSSProperties} />
        ))}
        <h2 id="reviews-title">Quem abriu, conta.</h2>
        <figure key={now} aria-live="polite">
          <figcaption>
            <strong>{r.name}</strong>
            <span>{r.role}</span>
          </figcaption>
          <blockquote>{r.quote}</blockquote>
        </figure>
        <div className="reviews-nav" role="group" aria-label="Escolher depoimento">
          {REVIEWS.map((x, i) => (
            <button key={x.name} type="button" aria-pressed={i === now} aria-label={`Depoimento ${i + 1}, ${x.name}`} onClick={() => setNow(i)}>
              {two(i + 1)}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

export function Duvidas() {
  const stick = useStickyTop<HTMLElement>();
  const [open, setOpen] = useState<string | null>(null);
  const [ref, seen] = useReveal<HTMLDivElement>(0.15);
  return (
    <>
      <span className="anchor-flow" id="duvidas" />
      <span className="anchor-flow" id="empresas" />
      <section className="layer faq" ref={stick} aria-labelledby="faq-title">
        <h2 id="faq-title">Dúvidas antes do primeiro gole</h2>
        <div className="faq-list" ref={ref} data-in={seen} data-open={open !== null}>
          {FAQ.map((it, i) => {
            const on = open === it.id;
            return (
              <div className="faq-item" key={it.id} data-on={on} style={{ "--i": i } as React.CSSProperties}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-${it.id}`} onClick={() => setOpen(on ? null : it.id)}>
                    <FaqArt icon={it.icon} />
                    <span>{it.q}</span>
                    <i aria-hidden="true" />
                  </button>
                </h3>
                <div className="faq-answer" id={`faq-${it.id}`} inert={!on}>
                  <div><p>{it.a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "Loja", links: [["Os 11 sabores", flavorsUrl()], ["Packs", "/#loja"], ["Assinatura", "/#loja"], ["Minha Conta", LINKS.account]] },
  { title: "A Marca", links: [["O que vai na lata", "/#formula"], ["Quem já abriu", "/#avaliacoes"], ["Dúvidas", "/#duvidas"]] },
  { title: "Onde encontrar", links: [["Bares & Mercados", "/#empresas"], ["Instagram", LINKS.instagram], ["TikTok", LINKS.tiktok]] },
];

export function Rodape() {
  const [ref, seen] = useReveal<HTMLDivElement>(0.3);
  return (
    <>
      <span className="anchor-flow" id="rodape" />
      <footer className="layer footer">
        <img className="footer-bg" src="/img/noite.webp" alt="" loading="lazy" />
        <div className="footer-top">
          <div className="footer-seal"><BrandSeal /></div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2>{c.title}</h2>
              <ul>
                {c.links.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-end" ref={ref} data-in={seen}>
          <p className="footer-legal"><span>© 2026 Brava Botânic</span><span>Beba bem gelada</span></p>
          <p className="footer-mark" aria-hidden="true"><span>Brava Botânic</span></p>
          <img className="footer-can" src="/img/lata-rodape.webp" alt="" loading="lazy" />
        </div>
      </footer>
    </>
  );
}
