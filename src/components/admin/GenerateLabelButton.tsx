"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function GenerateLabelButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (!confirm("Isso vai comprar o frete de verdade usando o saldo da conta Melhor Envio. Continuar?")) {
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/label`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível gerar a etiqueta.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleClick}
        disabled={loading}
        className="rounded-full border border-[#7a4a2b] px-4 py-1.5 text-sm font-medium text-[#7a4a2b] hover:bg-[#f3e6d8] disabled:opacity-60"
      >
        {loading ? "Gerando..." : "Gerar etiqueta"}
      </button>
      {error && <p className="max-w-56 text-right text-xs text-red-700">{error}</p>}
    </div>
  );
}
