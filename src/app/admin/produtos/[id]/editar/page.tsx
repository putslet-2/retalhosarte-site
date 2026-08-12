import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCategories } from "@/data/products";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditarProdutoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { order: "asc" } } },
    }),
    getCategories(),
  ]);

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/admin/produtos" className="text-sm text-[#7a4a2b] hover:underline">
        ← Voltar
      </Link>
      <h1 className="mt-2 font-serif text-xl font-semibold text-[#5c4630]">
        Editar {product.title}
      </h1>
      <ProductForm
        categories={categories}
        productId={product.id}
        initial={{
          title: product.title,
          category: product.category,
          description: product.description,
          costPrice: product.costPrice ?? 0,
          laborHours: product.laborHours ?? 0,
          price: product.priceFrom,
          weightGrams: product.weightGrams,
          lengthCm: product.lengthCm,
          widthCm: product.widthCm,
          heightCm: product.heightCm,
          image: product.image,
          images: product.images.map((i) => i.url),
        }}
      />
    </div>
  );
}
