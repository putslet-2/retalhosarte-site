"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { formatPrice, type Product } from "@/data/product-types";

export function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [optionIndex, setOptionIndex] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const hasOptions = product.options.length > 0;
  const selected = hasOptions ? product.options[optionIndex] : null;
  const price = selected ? selected.price : product.priceFrom;
  const mlItemId = selected ? selected.mlItemId : product.mlItemId;

  const gallery = [product.image, ...product.images];
  const images = selected?.image
    ? [selected.image, ...gallery.filter((src) => src !== selected.image)]
    : gallery;
  const image = images[activeImageIndex] ?? images[0];

  function handleAddToCart() {
    const key = `${product.slug}${selected ? `:${selected.mlItemId}` : ""}`;
    addItem(
      {
        key,
        slug: product.slug,
        title: product.title,
        optionLabel: selected?.label,
        mlItemId,
        price,
        image,
      },
      quantity
    );
    setAdded(true);
  }

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#f3e6d8]">
          <Image
            src={image}
            alt={selected ? `${product.title} — ${selected.label}` : product.title}
            fill
            className="object-cover"
            sizes="(min-width: 640px) 50vw, 100vw"
            priority
          />
        </div>

        {images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActiveImageIndex(i)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                  i === activeImageIndex ? "border-[#7a4a2b]" : "border-transparent"
                }`}
                aria-label={`Ver foto ${i + 1}`}
              >
                <Image src={src} alt="" fill className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <span className="text-xs font-medium uppercase tracking-wide text-[#a08769]">
          {product.category}
        </span>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-[#5c4630]">
          {product.title}
        </h1>
        <p className="mt-3 text-[#7a6249]">{product.description}</p>
        <p className="mt-2 text-sm text-[#a08769]">
          Feito com linha de amigurumi Círculo 100% algodão — macia, resistente e
          fácil de cuidar —, enchimento de fibra siliconizada hipoalergênica e
          olhos de segurança com trava.
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <p className="text-2xl font-semibold text-[#7a4a2b]">{formatPrice(price)}</p>

          {hasOptions && (
            <div>
              <label className="text-sm font-medium text-[#5c4630]">Opção</label>
              <select
                className="mt-1 block w-full rounded-lg border border-[#e8d9c8] bg-white px-3 py-2 text-[#5c4630]"
                value={optionIndex}
                onChange={(e) => {
                  setOptionIndex(Number(e.target.value));
                  setActiveImageIndex(0);
                  setAdded(false);
                }}
              >
                {product.options.map((opt, i) => (
                  <option key={opt.mlItemId} value={i}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-[#5c4630]">Quantidade</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => {
                setQuantity(Math.max(1, Number(e.target.value) || 1));
                setAdded(false);
              }}
              className="mt-1 block w-24 rounded-lg border border-[#e8d9c8] bg-white px-3 py-2 text-[#5c4630]"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={handleAddToCart}
              className="rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22]"
            >
              Adicionar ao carrinho
            </button>
            {added && (
              <button
                onClick={() => router.push("/carrinho")}
                className="rounded-full border border-[#7a4a2b] px-6 py-3 font-medium text-[#7a4a2b] hover:bg-[#f3e6d8]"
              >
                Ir para o carrinho →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
