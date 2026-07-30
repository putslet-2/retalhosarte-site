import { prisma } from "../src/lib/db";
import rawProducts from "../src/data/products-raw.json";

type RawOption = { label: string; price: number; mlItemId: string };
type RawProduct = {
  slug: string;
  title: string;
  category: string;
  priceFrom: number;
  priceTo: number;
  options: RawOption[];
  mlItemId: string;
};

const descriptionsByCategory: Record<string, string> = {
  "Presépios":
    "Peça de presépio feita à mão em crochê (técnica amigurumi), com atenção aos detalhes. Feita sob encomenda.",
  Natal:
    "Boneco natalino feito à mão em crochê (técnica amigurumi), macio e cheio de detalhes. Feito sob encomenda.",
  "Bichinhos e Bonecas":
    "Amigurumi feito à mão em crochê, com acabamento cuidadoso e materiais de qualidade. Feito sob encomenda.",
  "Bonecos e Bebês":
    "Boneco de crochê (amigurumi) feito à mão, ideal para presentear ou decorar. Feito sob encomenda.",
  "Pelúcias":
    "Amigurumi fofo feito à mão em crochê, com toque macio e visual encantador. Feito sob encomenda.",
  "Artigos para Bebês":
    "Peça artesanal em crochê pensada com carinho para os pequenos. Feita sob encomenda.",
  Chaveiros:
    "Chaveiro artesanal feito à mão em crochê (amigurumi), um mimo cheio de personalidade. Feito sob encomenda.",
  Outros: "Peça artesanal feita à mão em crochê (técnica amigurumi). Feita sob encomenda.",
};

const realImagesBySlug: Record<string, string> = {
  "presepio-em-amigurumi-4-pecas": "/products/presepio-em-amigurumi-4-pecas.png",
  "girafinha-em-amigurumi": "/products/girafinha-em-amigurumi.png",
  "girafa-da-linha-safari-em-amigurumi": "/products/girafa-da-linha-safari-em-amigurumi.png",
  "leao-em-amigurumi": "/products/leao-em-amigurumi.png",
};

type SeedProduct = RawProduct & { image: string; description: string };

const manualProducts: SeedProduct[] = [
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

const seedProducts: SeedProduct[] = [
  ...(rawProducts as RawProduct[]).map((p) => ({
    ...p,
    image: realImagesBySlug[p.slug] ?? "/products/placeholder.svg",
    description: descriptionsByCategory[p.category] ?? descriptionsByCategory.Outros,
  })),
  ...manualProducts,
];

async function main() {
  let created = 0;
  let skipped = 0;

  for (const p of seedProducts) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) {
      // Produto já existe (possivelmente editado à mão no Prisma Studio) — não
      // sobrescreve. Rodar o seed de novo só adiciona produtos novos.
      skipped++;
      continue;
    }

    await prisma.product.create({
      data: {
        slug: p.slug,
        title: p.title,
        category: p.category,
        priceFrom: p.priceFrom,
        priceTo: p.priceTo,
        mlItemId: p.mlItemId,
        image: p.image,
        description: p.description,
        options: {
          create: p.options.map((o) => ({
            label: o.label,
            price: o.price,
            mlItemId: o.mlItemId,
          })),
        },
      },
    });
    created++;
  }

  console.log(`Seed concluído: ${created} produto(s) criado(s), ${skipped} já existiam (mantidos).`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
