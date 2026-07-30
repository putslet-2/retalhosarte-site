import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartForm } from "@/components/AddToCartForm";
import { getProductBySlug, products } from "@/data/products";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return { title: product ? `${product.title} — Retalhos & Arte` : "Produto não encontrado" };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/produtos" className="text-sm text-[#7a4a2b] hover:underline">
        ← Voltar para produtos
      </Link>

      <div className="mt-4 grid gap-8 sm:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#f3e6d8]">
          <Image
            src={product.image}
            alt={product.title}
            fill
            className="object-cover"
            sizes="(min-width: 640px) 50vw, 100vw"
            priority
          />
        </div>

        <div>
          <span className="text-xs font-medium uppercase tracking-wide text-[#a08769]">
            {product.category}
          </span>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#5c4630]">
            {product.title}
          </h1>
          <p className="mt-3 text-[#7a6249]">{product.description}</p>

          <div className="mt-6">
            <AddToCartForm product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
