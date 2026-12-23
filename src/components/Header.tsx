import { LINKS, flavorsUrl } from "../data";
import { useCart } from "../lib/cart";

export function Header({ tone, page, solid }: { tone: "light" | "dark"; page?: "sabores"; solid?: boolean }) {
  const { count, setOpen } = useCart();
  return (
    <header className="header" data-tone={tone} data-solid={solid || undefined}>
      <nav aria-label="Principal">
        <a href={flavorsUrl()} aria-current={page && "page"}>Sabores</a>
        <a href="/#empresas" className="wide">Bares &amp; Mercados</a>
      </nav>
      <a href="/#topo" className="header-logo">Brava Botânic</a>
      <div className="header-actions">
        <a href={LINKS.account} className="wide">Minha Conta</a>
        <button type="button" onClick={() => setOpen(true)}>Carrinho ({count})</button>
      </div>
    </header>
  );
}
