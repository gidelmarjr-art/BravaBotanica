/** Todo o conteúdo editável do site fica aqui: sabores, preços, textos e links. */

export type FlavorId = "verde" | "ambar" | "hibisco" | "tangerina" | "maracuja" | "melancia" | "pitanga" | "jabuticaba" | "mate" | "cunha" | "coco";
export type Family = "citrico" | "frutado" | "picante" | "ervas";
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
  /** Cor do texto impresso, para latas claras. Sem ela, o texto é creme. */
  print?: string;
  family: Family;
  /** Comida que combina, mostrada na página de sabores. */
  pair: string;
}

/** Filtros da página de sabores. */
export const FAMILIES: { id: Family; name: string }[] = [
  { id: "citrico", name: "Cítricos" },
  { id: "frutado", name: "Frutados" },
  { id: "picante", name: "Picantes" },
  { id: "ervas", name: "Ervas e flores" },
];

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
    family: "citrico",
    pair: "Peixe frito e ceviche",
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
    family: "picante",
    pair: "Hambúrguer e comida apimentada",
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
    family: "ervas",
    pair: "Queijos e carne de porco",
  },
  {
    id: "tangerina",
    name: "Laranja Tangerina",
    label: "Tangerina e alecrim",
    headline: ["Laranja", "na lata"],
    note: "Cítrico, solar e perfumado",
    botanicals: "Tangerina, alecrim",
    sugar: "10 g",
    kcal: "42 kcal",
    panel: "#ee6b1c",
    ink: "#1c0d02",
    can: "#d24c08",
    canDeep: "#852a02",
    accent: "#ff9d2e",
    family: "citrico",
    pair: "Frango assado e queijo coalho",
  },
  {
    id: "maracuja",
    name: "Amarelo Maracujá",
    label: "Maracujá e manjericão",
    headline: ["Amarelo", "sem sono"],
    note: "Ácido, cheiroso e tropical",
    botanicals: "Maracujá, manjericão",
    sugar: "10 g",
    kcal: "43 kcal",
    panel: "#f2c51b",
    ink: "#1c1503",
    can: "#e3ab08",
    canDeep: "#6b4700",
    accent: "#ffd53d",
    print: "#382500",
    family: "frutado",
    pair: "Peixe grelhado e moqueca",
  },
  {
    id: "melancia",
    name: "Rosa Melancia",
    label: "Melancia e hortelã",
    headline: ["Rosa", "de verão"],
    note: "Leve, fresco e suculento",
    botanicals: "Melancia, hortelã",
    sugar: "8 g",
    kcal: "35 kcal",
    panel: "#f2788f",
    ink: "#2a0610",
    can: "#cf3159",
    canDeep: "#760f30",
    accent: "#ff7f97",
    family: "frutado",
    pair: "Salada com queijo feta",
  },
  {
    id: "pitanga",
    name: "Rubro Pitanga",
    label: "Pitanga e pimenta-rosa",
    headline: ["Rubro", "de quintal"],
    note: "Frutado, com ardor no fim",
    botanicals: "Pitanga, pimenta-rosa",
    sugar: "9 g",
    kcal: "39 kcal",
    panel: "#bf1f2b",
    ink: "#ffffff",
    can: "#a3111e",
    canDeep: "#58040f",
    accent: "#ff6152",
    family: "picante",
    pair: "Linguiça na brasa e vinagrete",
  },
  {
    id: "jabuticaba",
    name: "Preto Jabuticaba",
    label: "Jabuticaba e canela",
    headline: ["Preto", "do pé"],
    note: "Encorpado, escuro e quente",
    botanicals: "Jabuticaba, canela",
    sugar: "11 g",
    kcal: "45 kcal",
    panel: "#2a1636",
    ink: "#ffffff",
    can: "#2b1338",
    canDeep: "#14061f",
    accent: "#a87bdb",
    family: "frutado",
    pair: "Costela e chocolate amargo",
  },
  {
    id: "mate",
    name: "Oliva Mate",
    label: "Erva-mate e limão siciliano",
    headline: ["Oliva", "que acende"],
    note: "Herbal, tostado e seco",
    botanicals: "Erva-mate, limão siciliano",
    sugar: "7 g",
    kcal: "30 kcal",
    panel: "#5f6d1f",
    ink: "#ffffff",
    can: "#4c5a17",
    canDeep: "#262f08",
    accent: "#e6cb52",
    family: "ervas",
    pair: "Pão de queijo e pastel",
  },
  {
    id: "cunha",
    name: "Azul Cunhã",
    label: "Flor de cunhã e capim-limão",
    headline: ["Azul", "sem truque"],
    note: "Floral, limpo e delicado",
    botanicals: "Flor de cunhã, capim-limão",
    sugar: "8 g",
    kcal: "33 kcal",
    panel: "#2b3fae",
    ink: "#ffffff",
    can: "#2436a0",
    canDeep: "#111a58",
    accent: "#8b9dff",
    family: "ervas",
    pair: "Comida tailandesa e sushi",
  },
  {
    id: "coco",
    name: "Branco Coco",
    label: "Coco e limão-taiti",
    headline: ["Branco", "de praia"],
    note: "Macio, leve e cítrico",
    botanicals: "Coco, limão-taiti",
    sugar: "9 g",
    kcal: "40 kcal",
    panel: "#e9dfca",
    ink: "#24160c",
    can: "#f1e8d4",
    canDeep: "#4b2e1a",
    accent: "#b57a45",
    print: "#3a2314",
    family: "frutado",
    pair: "Camarão e tapioca",
  },
];

/** Os três que aparecem na página inicial. Os demais ficam só em /sabores/. */
export const CLASSICS = FLAVORS.slice(0, 3);
export const flavorsUrl = (id?: FlavorId) => (id ? `/sabores/#${id}` : "/sabores/");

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
    detail: "Verde, Âmbar e Roxo, quatro de cada",
    image: "/img/box.webp",
    hover: "/img/hover-box.webp",
    badge: "Mais pedido",
    prices: { 12: 9490 },
  },
];

/** Vitrine da página inicial: os clássicos e a caixa. */
export const HOME_PRODUCTS = PRODUCTS.filter((p) => p.id === "degustacao" || CLASSICS.some((f) => f.id === p.id));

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
