import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/data/product-types";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminProdutosPage() {
  const products = await prisma.product.findMany({
    orderBy: [{ category: "asc" }, { title: "asc" }],
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <AdminNav />
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Produtos</h1>
        <Link
          href="/admin/produtos/novo"
          className="rounded-full bg-[#7a4a2b] px-5 py-2 text-sm font-medium text-[#fdf8f2] hover:bg-[#653c22]"
        >
          + Novo produto
        </Link>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {products.map((product) => (
          <li
            key={product.id}
            className="flex items-center gap-4 rounded-xl border border-[#e8d9c8] bg-white p-3"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f3e6d8]">
              <Image src={product.image} alt={product.title} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-[#5c4630]">{product.title}</p>
              <p className="text-xs text-[#a08769]">
                {product.category} · {formatPrice(product.priceFrom)}
              </p>
            </div>
            <Link
              href={`/admin/produtos/${product.id}/editar`}
              className="rounded-full border border-[#7a4a2b] px-4 py-1.5 text-sm text-[#7a4a2b] hover:bg-[#f3e6d8]"
            >
              Editar
            </Link>
            <DeleteProductButton productId={product.id} productTitle={product.title} />
          </li>
        ))}

        {products.length === 0 && (
          <p className="text-sm text-[#a08769]">Nenhum produto cadastrado ainda.</p>
        )}
      </ul>
    </div>
  );
}
