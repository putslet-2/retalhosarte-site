import raw from "./products-raw.json";

export type ProductOption = {
  label: string;
  price: number;
  mlItemId: string;
};

export type Product = {
  slug: string;
  title: string;
  category: string;
  priceFrom: number;
  priceTo: number;
  options: ProductOption[];
  mlItemId: string;
  image: string;
  description: string;
};

const descriptionsByCategory: Record<string, string> = {
  "Presépios":
    "Peça de presépio feita à mão em crochê (técnica amigurumi), com atenção aos detalhes. Feita sob encomenda.",
  "Natal":
    "Boneco natalino feito à mão em crochê (técnica amigurumi), macio e cheio de detalhes. Feito sob encomenda.",
  "Bichinhos e Bonecas":
    "Amigurumi feito à mão em crochê, com acabamento cuidadoso e materiais de qualidade. Feito sob encomenda.",
  "Bonecos e Bebês":
    "Boneco de crochê (amigurumi) feito à mão, ideal para presentear ou decorar. Feito sob encomenda.",
  "Pelúcias":
    "Amigurumi fofo feito à mão em crochê, com toque macio e visual encantador. Feito sob encomenda.",
  "Artigos para Bebês":
    "Peça artesanal em crochê pensada com carinho para os pequenos. Feita sob encomenda.",
  "Chaveiros":
    "Chaveiro artesanal feito à mão em crochê (amigurumi), um mimo cheio de personalidade. Feito sob encomenda.",
  Outros:
    "Peça artesanal feita à mão em crochê (técnica amigurumi). Feita sob encomenda.",
};

// Fotos reais recebidas (aguardando confirmação de qual variação exata cada uma
// retrata) — todo o restante do catálogo usa o placeholder até termos as fotos.
const realImagesBySlug: Record<string, string> = {
  "presepio-em-amigurumi-4-pecas": "/products/presepio-em-amigurumi-4-pecas.png",
  "girafinha-em-amigurumi": "/products/girafinha-em-amigurumi.png",
  "girafa-da-linha-safari-em-amigurumi": "/products/girafa-da-linha-safari-em-amigurumi.png",
  "leao-em-amigurumi": "/products/leao-em-amigurumi.png",
};

// Produtos novos que ainda não estão na planilha do Mercado Livre — adicionados
// manualmente. Preço é uma estimativa (baseada em peças de complexidade
// parecida) até a Retalhos & Arte confirmar o valor definitivo.
const manualProducts: Product[] = [
  {
    slug: "elefante-em-amigurumi",
    title: "Elefante Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-ELEFANTE",
    image: "/products/elefante-em-amigurumi.png",
    description:
      "Amigurumi feito à mão em crochê, com acabamento cuidadoso e materiais de qualidade. Feito sob encomenda. (Preço estimado — a confirmar.)",
  },
  {
    slug: "macaquinho-em-amigurumi",
    title: "Macaquinho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MACAQUINHO",
    image: "/products/macaquinho-em-amigurumi.png",
    description:
      "Amigurumi feito à mão em crochê, com acabamento cuidadoso e materiais de qualidade. Feito sob encomenda. (Preço estimado — a confirmar.)",
  },
];

export const products: Product[] = [
  ...(raw as Omit<Product, "image" | "description">[]).map((p) => ({
    ...p,
    image: realImagesBySlug[p.slug] ?? "/products/placeholder.svg",
    description: descriptionsByCategory[p.category] ?? descriptionsByCategory.Outros,
  })),
  ...manualProducts,
];

export const categories: string[] = Array.from(
  new Set(products.map((p) => p.category))
).sort((a, b) => a.localeCompare(b, "pt-BR"));

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export type ResolvedCartItem = {
  title: string;
  optionLabel?: string;
  price: number;
  mlItemId: string;
};

/** Resolves a cart item key ("slug" or "slug:mlItemId") against the catalog, so
 * checkout always prices items from server-trusted data instead of client input. */
export function resolveCartKey(key: string): ResolvedCartItem | undefined {
  const [slug, mlItemId] = key.split(":");
  const product = getProductBySlug(slug);
  if (!product) return undefined;

  if (mlItemId) {
    const option = product.options.find((o) => o.mlItemId === mlItemId);
    if (!option) return undefined;
    return { title: product.title, optionLabel: option.label, price: option.price, mlItemId: option.mlItemId };
  }

  return { title: product.title, price: product.priceFrom, mlItemId: product.mlItemId };
}

export function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
