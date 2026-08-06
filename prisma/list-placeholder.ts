import "dotenv/config";
import { prisma } from "../src/lib/db";

async function main() {
  const products = await prisma.product.findMany({
    where: { image: "/products/placeholder.svg" },
    orderBy: { title: "asc" },
  });
  console.log(`Total sem foto: ${products.length}`);
  for (const p of products) {
    console.log(`- ${p.title} (${p.slug}) — R$${p.priceFrom}`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
