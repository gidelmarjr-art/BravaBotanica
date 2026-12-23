import { LINKS, flavorsUrl } from "../data";
import { useCart } from "../lib/cart";
import { useScrolled } from "../lib/hooks";

const NAV = [["Sabores", "/#sabores"], ["Loja", "/#loja"], ["Fórmula", "/#formula"], ["Dúvidas", "/#duvidas"], ["Bares & Mercados", "/#empresas"]];

/** Transparente no topo da página e branco assim que a rolagem começa. ink: cor do texto enquanto está transparente. */
export function Header({ ink = "light", page }: { ink?: "light" | "dark"; page?: "sabores" }) {
  const { count, setOpen } = useCart();
  const solid = useScrolled();
  return (
    <header className="header" data-solid={solid} data-tone={solid ? "dark" : ink}>
      <a href="/#topo" className="header-logo">Brava Botânic</a>
      <nav aria-label="Principal">
        {NAV.map(([name, href]) => <a key={name} href={href}>{name}</a>)}
      </nav>
      <div className="header-actions">
        <a href={LINKS.account} className="header-conta">Minha Conta</a>
        <button type="button" onClick={() => setOpen(true)}>Carrinho ({count})</button>
        <a href={page === "sabores" ? "#prateleira" : flavorsUrl()} className="btn header-destaque" aria-label="Ver todos os sabores">
          <span className="longo">Ver todos os sabores</span>
          <span className="curto">Sabores</span>
        </a>
      </div>
    </header>
  );
}
