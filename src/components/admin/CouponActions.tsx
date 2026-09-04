"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CouponActions({ couponId, active }: { couponId: string; active: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/coupons/${couponId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível atualizar o cupom.");
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Excluir esse cupom? Essa ação não pode ser desfeita.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/coupons/${couponId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível excluir.");
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleToggle}
        disabled={loading}
        className="rounded-full border border-[#e8d9c8] px-3 py-1.5 text-sm text-[#7a6249] hover:bg-[#f3e6d8] disabled:opacity-60"
      >
        {active ? "Desativar" : "Ativar"}
      </button>
      <button
        onClick={handleDelete}
        disabled={loading}
        className="rounded-full border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        Excluir
      </button>
    </div>
  );
}
