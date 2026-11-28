export type Category = "Mesa" | "Casa";

export type Product = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  category: Category;
  image: string;
};

// Catálogo fictício. Em produção, troque por uma consulta ao banco/CMS.
export const products: Product[] = [
  {
    id: "caneca-mare",
    name: "Caneca Maré",
    description: "300 ml, esmalte celadon, alça larga para dois dedos.",
    priceCents: 8900,
    category: "Mesa",
    image: "/products/caneca-mare.svg",
  },
  {
    id: "vaso-dunas",
    name: "Vaso Dunas",
    description: "32 cm de altura, esmalte ocre fosco, serve para galhos secos.",
    priceCents: 19800,
    category: "Casa",
    image: "/products/vaso-dunas.svg",
  },
  {
    id: "tigela-cobalto",
    name: "Tigela Cobalto",
    description: "700 ml, esmalte cobalto brilhante, vai ao forno e à lava-louças.",
    priceCents: 12400,
    category: "Mesa",
    image: "/products/tigela-cobalto.svg",
  },
  {
    id: "prato-grafite",
    name: "Prato Raso Grafite",
    description: "26 cm, esmalte grafite acetinado, borda levemente elevada.",
    priceCents: 9600,
    category: "Mesa",
    image: "/products/prato-grafite.svg",
  },
  {
    id: "jarra-ribeira",
    name: "Jarra Ribeira",
    description: "1,2 L, esmalte rosa-cinza, bico que não pinga.",
    priceCents: 21900,
    category: "Mesa",
    image: "/products/jarra-ribeira.svg",
  },
  {
    id: "cachepo-orvalho",
    name: "Cachepô Orvalho",
    description: "18 cm de diâmetro, esmalte azul-acinzentado, com prato embutido.",
    priceCents: 14500,
    category: "Casa",
    image: "/products/cachepo-orvalho.svg",
  },
];

export const productById = new Map(products.map((p) => [p.id, p]));

export const MAX_QTY = 10;
export const FREE_SHIPPING_FROM_CENTS = 30000;
const FLAT_SHIPPING_CENTS = 2490;

// Usada no cliente (resumo) e no servidor (total oficial do pedido).
export function shippingCents(subtotalCents: number): number {
  return subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_FROM_CENTS
    ? 0
    : FLAT_SHIPPING_CENTS;
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatBRL = (cents: number) => brl.format(cents / 100);
