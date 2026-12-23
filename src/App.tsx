import { useCallback, useEffect, useState } from "react";
import { Carrinho, CompraRapida } from "./components/Compra";
import { Entrada } from "./components/Entrada";
import { Header } from "./components/Header";
import { Loja } from "./components/Loja";
import { Palco } from "./components/Palco";
import { Avaliacoes, Duvidas, Formula, Manifesto, Rodape } from "./components/Secoes";
import { flavorById, type FlavorId } from "./data";
import { CartProvider } from "./lib/cart";
import { usePageState } from "./lib/hooks";

export function App() {
  const [flavor, setFlavor] = useState<FlavorId>("verde");
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  const { tone, floating } = usePageState(flavorById(flavor).ink);
  // Quem chega da página de sabores por um link como /#loja: a seção só existe depois que o React monta.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
  }, []);
  return (
    <CartProvider>
      <Entrada step={step} onDone={done} />
      <Header tone={tone} />
      <main>
        <Palco flavor={flavor} onFlavor={setFlavor} onProgress={setStep} ready={ready} />
        <div className="layers">
          <Loja />
          <Formula />
          <Manifesto />
          <Avaliacoes />
          <Duvidas />
          <Rodape />
        </div>
      </main>
      <CompraRapida show={floating} flavor={flavor} />
      <Carrinho />
    </CartProvider>
  );
}
