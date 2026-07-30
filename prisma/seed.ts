import { prisma } from "../src/lib/db";
import { seedProducts } from "./seed-data";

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
            image: o.image,
          })),
        },
        images: {
          create: p.images.map((url, i) => ({ url, order: i })),
        },
      },
    });
    created++;
  }

  console.log(`Seed concluído: ${created} produto(s) criado(s), ${skipped} já existiam (mantidos).`);

  // Cupom de exemplo, só pra já dar pra testar o fluxo de desconto.
  // Crie/edite outros cupons direto no Prisma Studio (tabela Coupon).
  await prisma.coupon.upsert({
    where: { code: "BEMVINDA10" },
    update: {},
    create: { code: "BEMVINDA10", type: "percent", value: 10, active: true },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
