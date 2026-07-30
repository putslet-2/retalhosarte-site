// Reaplica as descrições definidas em seed.ts nos produtos que já existem no
// banco (o `prisma db seed` normal não sobrescreve produtos existentes, então
// esse script serve para atualizar só o campo `description` em massa).
import { prisma } from "../src/lib/db";
import { seedProducts } from "./seed-data";

async function main() {
  let updated = 0;
  for (const p of seedProducts) {
    const result = await prisma.product.updateMany({
      where: { slug: p.slug },
      data: { description: p.description },
    });
    updated += result.count;
  }
  console.log(`Descrições atualizadas em ${updated} produto(s).`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
