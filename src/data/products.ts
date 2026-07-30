import "server-only";
import { prisma } from "@/lib/db";
import type { Product } from "./product-types";

export type { Product, ProductOption } from "./product-types";
export { formatPrice } from "./product-types";

export async function getProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    include: { options: true },
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });
  return rows;
}

export async function getCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
  });
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return prisma.product.findUnique({
    where: { slug },
    include: { options: true },
  });
}

export type ResolvedCartItem = {
  title: string;
  optionLabel?: string;
  price: number;
  mlItemId: string;
  productId: string;
};

/** Resolves a cart item key ("slug" or "slug:mlItemId") against the catalog, so
 * checkout always prices items from server-trusted data instead of client input. */
export async function resolveCartKey(key: string): Promise<ResolvedCartItem | undefined> {
  const [slug, mlItemId] = key.split(":");
  const product = await getProductBySlug(slug);
  if (!product) return undefined;

  if (mlItemId) {
    const option = product.options.find((o) => o.mlItemId === mlItemId);
    if (!option) return undefined;
    return {
      title: product.title,
      optionLabel: option.label,
      price: option.price,
      mlItemId: option.mlItemId,
      productId: product.id,
    };
  }

  return {
    title: product.title,
    price: product.priceFrom,
    mlItemId: product.mlItemId,
    productId: product.id,
  };
}
