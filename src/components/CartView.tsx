"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/data/product-types";

export function CartView() {
  const { items, removeItem, updateQuantity, totalPrice } = useCart();
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setError(null);
    if (!buyer.name || !buyer.email || !buyer.phone) {
      setError("Preencha nome, e-mail e telefone para continuar.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ key: i.key, quantity: i.quantity })),
          buyer,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Não foi possível iniciar o pagamento.");
      }
      const data = await res.json();
      window.location.href = data.initPoint;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 text-center text-[#7a6249]">
        <p>Seu carrinho está vazio.</p>
        <Link href="/produtos" className="mt-4 inline-block text-[#7a4a2b] hover:underline">
          Ver produtos →
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex gap-4 rounded-xl border border-[#e8d9c8] bg-white p-3"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f3e6d8]">
                <Image src={item.image} alt={item.title} fill className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col">
                <span className="font-medium text-[#5c4630]">{item.title}</span>
                {item.optionLabel && (
                  <span className="text-xs text-[#a08769]">{item.optionLabel}</span>
                )}
                <span className="mt-1 text-sm text-[#7a4a2b]">{formatPrice(item.price)}</span>
                <div className="mt-auto flex items-center gap-3 pt-2">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.key, Number(e.target.value) || 1)}
                    className="w-16 rounded border border-[#e8d9c8] px-2 py-1 text-sm"
                  />
                  <button
                    onClick={() => removeItem(item.key)}
                    className="text-sm text-[#a08769] hover:text-red-700"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-[#e8d9c8] bg-white p-4 h-fit">
        <div className="flex justify-between text-lg font-semibold text-[#5c4630]">
          <span>Total</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <input
            placeholder="Nome completo"
            value={buyer.name}
            onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <input
            placeholder="E-mail"
            type="email"
            value={buyer.email}
            onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <input
            placeholder="Telefone / WhatsApp"
            value={buyer.phone}
            onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="mt-4 w-full rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
        >
          {loading ? "Redirecionando..." : "Finalizar compra"}
        </button>
        <p className="mt-2 text-center text-xs text-[#a08769]">
          Pagamento processado com segurança pelo Mercado Pago.
        </p>
      </div>
    </div>
  );
}
