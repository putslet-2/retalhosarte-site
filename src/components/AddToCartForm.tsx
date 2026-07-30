"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { formatPrice, type Product } from "@/data/product-types";

export function AddToCartForm({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [optionIndex, setOptionIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const hasOptions = product.options.length > 0;
  const selected = hasOptions ? product.options[optionIndex] : null;
  const price = selected ? selected.price : product.priceFrom;
  const mlItemId = selected ? selected.mlItemId : product.mlItemId;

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
        image: product.image,
      },
      quantity
    );
    setAdded(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-2xl font-semibold text-[#7a4a2b]">{formatPrice(price)}</p>

      {hasOptions && (
        <div>
          <label className="text-sm font-medium text-[#5c4630]">Opção</label>
          <select
            className="mt-1 block w-full rounded-lg border border-[#e8d9c8] bg-white px-3 py-2 text-[#5c4630]"
            value={optionIndex}
            onChange={(e) => {
              setOptionIndex(Number(e.target.value));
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
  );
}
