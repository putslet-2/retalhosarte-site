import Link from "next/link";
import { getCategories } from "@/data/products";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NovoProdutoPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/admin/produtos" className="text-sm text-[#7a4a2b] hover:underline">
        ← Voltar
      </Link>
      <h1 className="mt-2 font-serif text-xl font-semibold text-[#5c4630]">Novo produto</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
