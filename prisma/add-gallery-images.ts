// Adiciona as fotos extras (seed-data.ts) aos produtos que já existem no banco
// mas ainda não têm nenhuma foto de galeria — assim não duplica se rodar de
// novo, e não mexe em galerias que a Retalhos Arte já tenha organizado à
// mão no Prisma Studio.
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { seedProducts } from "./seed-data";

async function main() {
  let updated = 0;
  for (const p of seedProducts) {
    if (p.images.length === 0) continue;

    const product = await prisma.product.findUnique({
      where: { slug: p.slug },
      include: { images: true },
    });
    if (!product || product.images.length > 0) continue;

    await prisma.productImage.createMany({
      data: p.images.map((url, i) => ({ url, order: i, productId: product.id })),
    });
    updated++;
  }
  console.log(`Galeria adicionada em ${updated} produto(s).`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
