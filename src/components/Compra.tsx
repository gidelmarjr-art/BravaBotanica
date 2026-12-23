import { useEffect, useRef, useState } from "react";
import { LINKS, PRODUCTS, brl, type FlavorId, type Pack } from "../data";
import { linePrice, useCart } from "../lib/cart";

/** Card de compra rápida, acompanha o sabor escolhido na seção 2. */
export function CompraRapida({ show, flavor }: { show: boolean; flavor: FlavorId }) {
  const [pack, setPack] = useState<Pack>(12);
  const { add } = useCart();
  const p = PRODUCTS.find((x) => x.id === flavor)!;
  return (
    <aside className="quick" data-show={show} inert={!show} aria-label="Compra rápida">
      <img src={p.hover} alt="" />
      <div className="quick-body">
        <div className="quick-row">
          <strong>{p.name}</strong>
          <select value={pack} onChange={(e) => setPack(Number(e.target.value) as Pack)} aria-label="Tamanho do pack">
            <option value={6}>6 latas</option>
            <option value={12}>12 latas</option>
          </select>
        </div>
        <div className="quick-row">
          <span className="quick-price">{brl(p.prices[pack]!)}</span>
          <button type="button" className="btn btn-dark" onClick={() => add({ product: flavor, pack, monthly: false })}>ADICIONAR</button>
        </div>
      </div>
    </aside>
  );
}

export function Carrinho() {
  const { lines, open, setOpen, setQty, total } = useCart();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog className="cart" ref={ref} onClose={() => setOpen(false)} onClick={(e) => e.target === ref.current && setOpen(false)} aria-labelledby="cart-title">
      <div className="cart-inner">
        <div className="cart-head">
          <h2 id="cart-title">Carrinho</h2>
          <button type="button" onClick={() => setOpen(false)}>Fechar</button>
        </div>
        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Nenhuma lata por aqui ainda.</p>
            <a className="btn btn-dark" href="/#loja" onClick={() => setOpen(false)}>Ver os packs</a>
          </div>
        ) : (
          <>
            <ul>
              {lines.map((l) => {
                const p = PRODUCTS.find((x) => x.id === l.product)!;
                return (
                  <li key={`${l.product}-${l.pack}-${l.monthly}`}>
                    <img src={p.image} alt="" />
                    <div>
                      <strong>{p.name}</strong>
                      <span>{l.pack} latas, {l.monthly ? "todo mês" : "compra única"}</span>
                      <div className="qty">
                        <button type="button" aria-label={`Tirar um pack de ${p.name}`} onClick={() => setQty(l, l.qty - 1)}>−</button>
                        <span>{l.qty}</span>
                        <button type="button" aria-label={`Mais um pack de ${p.name}`} onClick={() => setQty(l, l.qty + 1)}>+</button>
                      </div>
                    </div>
                    <b>{brl(linePrice(l))}</b>
                  </li>
                );
              })}
            </ul>
            <div className="cart-foot">
              <p><span>Total</span><b>{brl(total)}</b></p>
              <a className="btn btn-dark" href={LINKS.checkout}>Finalizar pedido</a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}

/** Tela de entrada: o contador acompanha o carregamento real da mata, das fontes e da lata. */
export function Entrada({ step, onDone }: { step: number; onDone(): void }) {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);
  const target = [12, 45, 70, 100][step];
  useEffect(() => {
    if (n >= target) return;
    const t = setTimeout(() => setN((v) => Math.min(target, v + 3)), 16);
    return () => clearTimeout(t);
  }, [n, target]);
  useEffect(() => {
    if (n < 100) return;
    onDone();
    const t = setTimeout(() => setGone(true), 1000);
    return () => clearTimeout(t);
  }, [n, onDone]);
  if (gone) return null;
  return (
    <div className="entrada" data-out={n >= 100} role="status">
      <p>Gelando<br />{n}%</p>
    </div>
  );
}
