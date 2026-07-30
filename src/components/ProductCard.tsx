import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/data/product-types";

export function ProductCard({ product }: { product: Product }) {
  const priceLabel =
    product.priceFrom === product.priceTo
      ? formatPrice(product.priceFrom)
      : `a partir de ${formatPrice(product.priceFrom)}`;

  return (
    <Link
      href={`/produtos/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#e8d9c8] bg-white transition hover:shadow-lg"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#f3e6d8]">
        <Image
          src={product.image}
          alt={product.title}
          fill
          className="object-cover transition group-hover:scale-105"
          sizes="(min-width: 768px) 25vw, 50vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-[#a08769]">
          {product.category}
        </span>
        <h3 className="font-serif text-base font-semibold text-[#5c4630]">
          {product.title}
        </h3>
        <p className="mt-auto pt-2 text-lg font-semibold text-[#7a4a2b]">{priceLabel}</p>
      </div>
    </Link>
  );
}
