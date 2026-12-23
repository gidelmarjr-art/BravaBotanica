import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PRODUCTS, priceOf, type Pack, type ProductId } from "../data";

export interface Line {
  product: ProductId;
  pack: Pack;
  monthly: boolean;
  qty: number;
}

const KEY = "brava-carrinho";
const same = (a: Omit<Line, "qty">, b: Omit<Line, "qty">) => a.product === b.product && a.pack === b.pack && a.monthly === b.monthly;

const load = (): Line[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((l) => PRODUCTS.some((p) => p.id === l.product && p.prices[l.pack as Pack]) && l.qty > 0) : [];
  } catch {
    return [];
  }
};

interface CartApi {
  lines: Line[];
  count: number;
  total: number;
  open: boolean;
  setOpen(v: boolean): void;
  add(line: Omit<Line, "qty">): void;
  setQty(line: Line, qty: number): void;
}

const Ctx = createContext<CartApi | null>(null);

export const linePrice = (l: Line) => priceOf(PRODUCTS.find((p) => p.id === l.product)!, l.pack, l.monthly) * l.qty;

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>(load);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* navegação privada: o carrinho vale só para esta visita */
    }
  }, [lines]);

  const api = useMemo<CartApi>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + linePrice(l), 0),
      open,
      setOpen,
      add: (line) => {
        setLines((prev) => (prev.some((l) => same(l, line)) ? prev.map((l) => (same(l, line) ? { ...l, qty: l.qty + 1 } : l)) : [...prev, { ...line, qty: 1 }]));
        setOpen(true);
      },
      setQty: (line, qty) => setLines((prev) => (qty < 1 ? prev.filter((l) => !same(l, line)) : prev.map((l) => (same(l, line) ? { ...l, qty } : l)))),
    }),
    [lines, open],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx)!;
