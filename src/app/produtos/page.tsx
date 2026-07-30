import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/data/products";

export const metadata = {
  title: "Produtos — Retalhos & Arte",
};

export default async function ProdutosPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const filtered = categoria ? products.filter((p) => p.category === categoria) : products;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">Produtos</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/produtos"
          className={`rounded-full border px-4 py-2 text-sm ${
            !categoria
              ? "border-[#7a4a2b] bg-[#7a4a2b] text-[#fdf8f2]"
              : "border-[#e8d9c8] bg-white text-[#5c4630] hover:border-[#7a4a2b]"
          }`}
        >
          Todos
        </Link>
        {categories.map((category) => (
          <Link
            key={category}
            href={`/produtos?categoria=${encodeURIComponent(category)}`}
            className={`rounded-full border px-4 py-2 text-sm ${
              categoria === category
                ? "border-[#7a4a2b] bg-[#7a4a2b] text-[#fdf8f2]"
                : "border-[#e8d9c8] bg-white text-[#5c4630] hover:border-[#7a4a2b]"
            }`}
          >
            {category}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-[#7a6249]">Nenhum produto encontrado nessa categoria.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
