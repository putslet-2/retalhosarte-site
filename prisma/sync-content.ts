// Aplica a foto definida em seed-data.ts nos produtos que já existem no banco,
// mas SÓ nos que ainda estão com o desenho placeholder — assim nunca sobrescreve
// uma foto que a Retalhos Arte tenha colocado à mão pelo Prisma Studio.
import "dotenv/config";
import { prisma } from "../src/lib/db";
import { seedProducts } from "./seed-data";

const PLACEHOLDER = "/products/placeholder.svg";

async function main() {
  let updated = 0;
  for (const p of seedProducts) {
    if (p.image === PLACEHOLDER) continue;
    const result = await prisma.product.updateMany({
      where: { slug: p.slug, image: PLACEHOLDER },
      data: { image: p.image },
    });
    updated += result.count;
  }
  console.log(`Foto atualizada em ${updated} produto(s) que ainda estavam com o placeholder.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
