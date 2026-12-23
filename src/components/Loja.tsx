import { useState } from "react";
import { PRODUCTS, SUBSCRIPTION_DISCOUNT, brl, priceOf, type Pack, type Product } from "../data";
import { useCart } from "../lib/cart";
import { useReveal, useStickyTop } from "../lib/hooks";

function Card({ product, monthly, index }: { product: Product; monthly: boolean; index: number }) {
  const packs = Object.keys(product.prices).map(Number) as Pack[];
  const [pack, setPack] = useState<Pack>(12);
  const { add } = useCart();
  const once = priceOf(product, pack, false);
  const sub = priceOf(product, pack, true);
  return (
    <li className="card" style={{ "--i": index } as React.CSSProperties}>
      <div className="card-media">
        <img src={product.image} alt={product.id === "degustacao" ? "Doze latas sortidas dos três sabores" : `Lata de ${product.name}`} width={880} height={1100} />
        <img src={product.hover} alt="" className="card-hover" loading="lazy" width={880} height={1100} />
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
            <div className="mode" role="group" aria-label="Forma de compra">
              <button type="button" aria-pressed={monthly} onClick={() => setMonthly(true)}>
                Assinatura mensal <b>-{SUBSCRIPTION_DISCOUNT * 100}%</b>
              </button>
              <button type="button" aria-pressed={!monthly} onClick={() => setMonthly(false)}>Compra única</button>
            </div>
            <h2 id="loja-title">Gelada na sua porta, todo mês.</h2>
          </div>
          <ul className="cards">
            {PRODUCTS.map((p, i) => <Card key={p.id} product={p} monthly={monthly} index={i} />)}
          </ul>
        </div>
      </section>
    </>
  );
}
