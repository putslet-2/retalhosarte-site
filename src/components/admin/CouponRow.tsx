"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CouponEditForm } from "@/components/admin/CouponEditForm";
import { formatPrice } from "@/data/product-types";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderValue: number | null;
  active: boolean;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
};

export function CouponRow({ coupon }: { coupon: Coupon }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  const expired = coupon.expiresAt ? new Date(coupon.expiresAt) < new Date() : false;
  const usedUp = coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses;

  async function handleToggle() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !coupon.active }),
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
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" });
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
    <li className="rounded-xl border border-[#e8d9c8] bg-white p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-[#5c4630]">{coupon.code}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                coupon.active && !expired && !usedUp
                  ? "bg-[#f3e6d8] text-[#7a4a2b]"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {!coupon.active
                ? "Desativado"
                : expired
                  ? "Expirado"
                  : usedUp
                    ? "Limite atingido"
                    : "Ativo"}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#7a6249]">
            {coupon.type === "percent"
              ? `${coupon.value}% de desconto`
              : `${formatPrice(coupon.value)} de desconto`}
            {coupon.minOrderValue ? ` · acima de ${formatPrice(coupon.minOrderValue)}` : ""}
          </p>
          <p className="mt-0.5 text-xs text-[#a08769]">
            Usado {coupon.usedCount}
            {coupon.maxUses !== null ? ` de ${coupon.maxUses}` : ""} vez
            {coupon.usedCount === 1 ? "" : "es"}
            {coupon.expiresAt
              ? ` · expira em ${new Date(coupon.expiresAt).toLocaleDateString("pt-BR")}`
              : ""}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setEditing((v) => !v)}
            className="rounded-full border border-[#e8d9c8] px-3 py-1.5 text-sm text-[#7a6249] hover:bg-[#f3e6d8]"
          >
            {editing ? "Fechar" : "Editar"}
          </button>
          <button
            onClick={handleToggle}
            disabled={loading}
            className="rounded-full border border-[#e8d9c8] px-3 py-1.5 text-sm text-[#7a6249] hover:bg-[#f3e6d8] disabled:opacity-60"
          >
            {coupon.active ? "Desativar" : "Ativar"}
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="rounded-full border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
          >
            Excluir
          </button>
        </div>
      </div>

      {editing && <CouponEditForm coupon={coupon} onDone={() => setEditing(false)} />}
    </li>
  );
}
