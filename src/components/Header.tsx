import { LINKS } from "../data";
import { useCart } from "../lib/cart";

export function Header({ tone }: { tone: "light" | "dark" }) {
  const { count, setOpen } = useCart();
  return (
    <header className="header" data-tone={tone}>
      <nav aria-label="Principal">
        <a href="#sabores">Sabores</a>
        <a href="#empresas" className="wide">Bares &amp; Mercados</a>
      </nav>
      <a href="#topo" className="header-logo">Brava Botânic</a>
      <div className="header-actions">
        <a href={LINKS.account} className="wide">Minha Conta</a>
        <button type="button" onClick={() => setOpen(true)}>Carrinho ({count})</button>
      </div>
    </header>
  );
}
