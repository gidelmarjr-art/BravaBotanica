/** Todo o conteúdo editável do site fica aqui: sabores, preços, textos e links. */

export type FlavorId = "verde" | "ambar" | "hibisco";
export type Pack = 6 | 12;

export interface Flavor {
  id: FlavorId;
  name: string;
  label: string;
  headline: [string, string];
  note: string;
  botanicals: string;
  sugar: string;
  kcal: string;
  /** Fundo da seção de sabores e a cor de texto que contrasta com ele. */
  panel: string;
  ink: string;
  /** Cores do rótulo da lata. */
  can: string;
  canDeep: string;
  accent: string;
}

// AMOSTRA: açúcar e calorias precisam ser trocados pelos valores do laudo nutricional.
export const FLAVORS: Flavor[] = [
  {
    id: "verde",
    name: "Verde Botânico",
    label: "Limão siciliano e hortelã",
    headline: ["Verde", "de arder"],
    note: "Cítrico, seco e refrescante",
    botanicals: "Limão siciliano, hortelã",
    sugar: "9 g",
    kcal: "38 kcal",
    panel: "#1d7c3c",
    ink: "#ffffff",
    can: "#0d6a38",
    canDeep: "#07401f",
    accent: "#f6d63c",
  },
  {
    id: "ambar",
    name: "Âmbar Gengibre",
    label: "Gengibre e casca de limão",
    headline: ["Âmbar", "que morde"],
    note: "Picante, quente e comprido",
    botanicals: "Gengibre fresco, casca de limão",
    sugar: "11 g",
    kcal: "46 kcal",
    panel: "#f0a01c",
    ink: "#1c1203",
    can: "#cf6a0c",
    canDeep: "#8a3d02",
    accent: "#ffe08a",
  },
  {
    id: "hibisco",
    name: "Roxo Hibisco",
    label: "Hibisco e limão",
    headline: ["Roxo", "sem doçura"],
    note: "Floral, ácido e vivo",
    botanicals: "Flor de hibisco, limão",
    sugar: "8 g",
    kcal: "34 kcal",
    panel: "#7d2370",
    ink: "#ffffff",
    can: "#64175c",
    canDeep: "#3a0a38",
    accent: "#ff7d9c",
  },
];

export const flavorById = (id: FlavorId) => FLAVORS.find((f) => f.id === id)!;

export type ProductId = FlavorId | "degustacao";

export interface Product {
  id: ProductId;
  name: string;
  detail: string;
  image: string;
  hover: string;
  badge?: string;
  /** Preço de compra única por tamanho de pack, em centavos. */
  prices: Partial<Record<Pack, number>>;
}

export const SUBSCRIPTION_DISCOUNT = 0.15;

// AMOSTRA: só o pack de 12 a R$ 89,90 veio do briefing.
export const PRODUCTS: Product[] = [
  ...FLAVORS.map<Product>((f) => ({
    id: f.id,
    name: f.name,
    detail: f.label,
    image: `/img/pack-${f.id}.webp`,
    hover: `/img/hover-${f.id}.webp`,
    prices: { 6: 4990, 12: 8990 },
  })),
  {
    id: "degustacao",
    name: "Box Degustação",
    detail: "Quatro latas de cada sabor",
    image: "/img/box.webp",
    hover: "/img/hover-box.webp",
    badge: "Mais pedido",
    prices: { 12: 9490 },
  },
];

export const priceOf = (p: Product, pack: Pack, monthly: boolean) => {
  const base = p.prices[pack] ?? 0;
  return monthly ? Math.round(base * (1 - SUBSCRIPTION_DISCOUNT)) : base;
};

export const brl = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const FORMULA = [
  { title: "Extrato natural", text: "Planta, fruta e raiz em infusão. O sabor sai daí e de mais nenhum lugar." },
  { title: "Água gaseificada", text: "Gás alto, bolha fina. É ele que faz a lata estalar quando abre." },
  { title: "Toque cítrico", text: "Suco de limão no lugar do acidulante de laboratório." },
  { title: "Zero corantes, zero conservantes", text: "A cor muda um pouco de lote para lote. É assim mesmo." },
];

// AMOSTRA: trocar por avaliações reais, com autorização de quem escreveu, antes de publicar.
/** focus: ponto horizontal da imagem que fica visível no celular. */
export const REVIEWS = [
  {
    quote: "Abri uma na mesa e acabou o pack antes da comida chegar.",
    name: "Marina T.",
    role: "Arquiteta, Belo Horizonte",
    image: "/img/mesa.webp",
    focus: "55%",
    alt: "Quatro amigos rindo em volta de uma mesa de madeira ao ar livre, com copos de refrigerante âmbar",
  },
  {
    quote: "Quem não bebe álcool parou de pedir água com gás no meu balcão.",
    name: "Caio R.",
    role: "Bartender, São Paulo",
    image: "/img/bar.webp",
    focus: "80%",
    alt: "Bartender servindo um copo de refrigerante de hibisco no balcão de um bar",
  },
  {
    quote: "Levei quente na mochila, gelei no rio e nunca mais fiz trilha sem.",
    name: "Lívia S.",
    role: "Guia de trilha, Paraty",
    image: "/img/rio.webp",
    focus: "77%",
    alt: "Duas amigas brindando sentadas em uma pedra com musgo na beira do rio",
  },
];

export type FaqIcon = "entrega" | "gelo" | "folha" | "ciclo" | "bar";

// AMOSTRA: confirmar prazos, validade e pedido mínimo.
export const FAQ: { id: string; icon: FaqIcon; q: string; a: string }[] = [
  {
    id: "entrega",
    icon: "entrega",
    q: "Em quanto tempo chega?",
    a: "De 2 a 5 dias úteis nas capitais e até 9 no restante do país. As latas viajam em caixa reforçada; se alguma chegar amassada, a gente repõe.",
  },
  {
    id: "conservacao",
    icon: "gelo",
    q: "Precisa guardar na geladeira?",
    a: "Não. Fechada, ela fica bem em lugar seco e longe do sol até a data impressa no fundo da lata. Gele por quatro horas antes de abrir.",
  },
  {
    id: "ingredientes",
    icon: "folha",
    q: "O que tem dentro, afinal?",
    a: "Água gaseificada, extrato natural da planta, suco de limão e um pouco de açúcar de cana. Sem corante, sem conservante e sem aroma artificial.",
  },
  {
    id: "assinatura",
    icon: "ciclo",
    q: "Como funciona a assinatura?",
    a: "Você escolhe os sabores e o tamanho do pack, e a caixa sai todo mês com 15% de desconto. Dá para trocar de sabor, pular um mês ou cancelar quando quiser.",
  },
  {
    id: "empresas",
    icon: "bar",
    q: "Vocês vendem para bares e mercados?",
    a: "Sim. Atendemos bares, restaurantes, mercados e empórios com tabela própria e reposição programada. Conte onde fica o seu balcão e a gente responde com a tabela.",
  },
];

/** Destinos que ainda dependem do backend ou de contas da marca. */
export const LINKS = {
  account: "#minha-conta",
  checkout: "#checkout",
  instagram: "#instagram",
  tiktok: "#tiktok",
};
