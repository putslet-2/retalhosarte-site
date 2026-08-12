import { getCategories, getProducts } from "@/data/products";
import { ProductFilters } from "@/components/ProductFilters";

export const metadata = {
  title: "Produtos — Retalhos Arte",
};

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">Produtos</h1>
      <ProductFilters products={products} categories={categories} initialCategory={categoria} />
    </div>
  );
}
