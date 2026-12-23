import { useState } from "react";
import { FLAVORS, HOME_PRODUCTS, SUBSCRIPTION_DISCOUNT, brl, flavorsUrl, priceOf, type Pack, type Product } from "../data";
import { useCart } from "../lib/cart";
import { useReveal, useStickyTop } from "../lib/hooks";

/** onView: leva o sabor para a lata em 3D, na página de sabores. */
export function Card({ product, monthly, index, onView }: { product: Product; monthly: boolean; index: number; onView?(): void }) {
  const packs = Object.keys(product.prices).map(Number) as Pack[];
  const [pack, setPack] = useState<Pack>(12);
  const { add } = useCart();
  const once = priceOf(product, pack, false);
  const sub = priceOf(product, pack, true);
  return (
    <li className="card" style={{ "--i": index } as React.CSSProperties}>
      <div className="card-media">
        <img src={product.image} alt={product.id === "degustacao" ? "Doze latas sortidas dos três sabores" : `Lata de ${product.name}`} width={880} height={1100} loading={index > 3 ? "lazy" : undefined} />
        <img src={product.hover} alt="" className="card-hover" loading="lazy" width={880} height={1100} />
        {onView && <button type="button" className="card-ver" onClick={onView} aria-label={`Ver ${product.name} em 3D`}><span>Ver em 3D</span></button>}
        {product.badge && <span className="card-badge">{product.badge}</span>}
      </div>
      <div className="card-head">
        <h3>{product.name}</h3>
        <p>{product.detail}</p>
      </div>
      <div className="packs" role="group" aria-label={`Tamanho do pack de ${product.name}`}>
        {packs.map((n) => (
          <button key={n} type="button" aria-pressed={pack === n} onClick={() => setPack(n)}>
            {n} latas
          </button>
        ))}
        <span>355 ml</span>
      </div>
      <div className="card-buy">
        <p>
          <strong>{brl(monthly ? sub : once)}</strong>
          <small>{monthly ? `Economia de ${brl(once - sub)} por mês` : `${brl(sub)} na assinatura`}</small>
        </p>
        <button type="button" className="btn btn-dark" onClick={() => add({ product: product.id, pack, monthly })} aria-label={`Adicionar ${product.name} ao carrinho`}>
          {monthly ? "Assinar" : "Adicionar"}
        </button>
      </div>
    </li>
  );
}

export function Modo({ monthly, onChange }: { monthly: boolean; onChange(v: boolean): void }) {
  return (
    <div className="mode" role="group" aria-label="Forma de compra">
      <button type="button" aria-pressed={monthly} onClick={() => onChange(true)}>
        Assinatura mensal <b>-{SUBSCRIPTION_DISCOUNT * 100}%</b>
      </button>
      <button type="button" aria-pressed={!monthly} onClick={() => onChange(false)}>Compra única</button>
    </div>
  );
}

export function Loja() {
  const stick = useStickyTop<HTMLElement>();
  const [ref, seen] = useReveal<HTMLDivElement>(0.12);
  const [monthly, setMonthly] = useState(true);
  return (
    <>
      <span className="anchor-flow" id="loja" />
      <section className="layer loja" ref={stick} aria-labelledby="loja-title">
        <div ref={ref} data-in={seen} className="reveal-group">
          <div className="loja-head">
            <Modo monthly={monthly} onChange={setMonthly} />
            <h2 id="loja-title">Gelada na sua porta, todo mês.</h2>
          </div>
          <ul className="cards">
            {HOME_PRODUCTS.map((p, i) => <Card key={p.id} product={p} monthly={monthly} index={i} />)}
          </ul>
          <a className="mais-sabores" href={flavorsUrl()}>
            <div>
              <h3>Tem mais oito na geladeira</h3>
              <p>Tangerina, maracujá, melancia, pitanga, jabuticaba, mate, cunhã e coco.</p>
              <span className="btn btn-light">Ver os {FLAVORS.length} sabores</span>
            </div>
            <img src="/img/novos.webp" alt="" width={1900} height={448} loading="lazy" />
          </a>
        </div>
      </section>
    </>
  );
}
