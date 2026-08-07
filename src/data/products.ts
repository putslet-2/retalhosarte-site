import "server-only";
import { prisma } from "@/lib/db";
import type { Product } from "./product-types";

export type { Product, ProductOption } from "./product-types";
export { formatPrice } from "./product-types";

type ProductRow = Awaited<ReturnType<typeof findProductRow>>;

function findProductRow(where: { slug: string } | { id: string }) {
  return prisma.product.findUnique({
    where,
    include: { options: true, images: { orderBy: { order: "asc" } } },
  });
}

function mapProduct(row: NonNullable<ProductRow>): Product {
  return { ...row, images: row.images.map((i) => i.url) };
}

export async function getProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    include: { options: true, images: { orderBy: { order: "asc" } } },
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });
  return rows.map(mapProduct);
}

export async function getCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
  });
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await findProductRow({ slug });
  return row ? mapProduct(row) : null;
}

export async function getRelatedProducts(
  category: string,
  excludeSlug: string,
  limit = 4
): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { category, slug: { not: excludeSlug } },
    include: { options: true, images: { orderBy: { order: "asc" } } },
    orderBy: { title: "asc" },
    take: limit,
  });
  return rows.map(mapProduct);
}

export type ResolvedCartItem = {
  title: string;
  optionLabel?: string;
  price: number;
  mlItemId: string;
  productId: string;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
};

/** Resolves a cart item key ("slug" or "slug:mlItemId") against the catalog, so
 * checkout always prices items from server-trusted data instead of client input. */
export async function resolveCartKey(key: string): Promise<ResolvedCartItem | undefined> {
  const [slug, mlItemId] = key.split(":");
  const product = await getProductBySlug(slug);
  if (!product) return undefined;

  const dimensions = {
    weightGrams: product.weightGrams,
    lengthCm: product.lengthCm,
    widthCm: product.widthCm,
    heightCm: product.heightCm,
  };

  if (mlItemId) {
    const option = product.options.find((o) => o.mlItemId === mlItemId);
    if (!option) return undefined;
    return {
      title: product.title,
      optionLabel: option.label,
      price: option.price,
      mlItemId: option.mlItemId,
      productId: product.id,
      ...dimensions,
    };
  }

  return {
    title: product.title,
    price: product.priceFrom,
    mlItemId: product.mlItemId,
    productId: product.id,
    ...dimensions,
  };
}
