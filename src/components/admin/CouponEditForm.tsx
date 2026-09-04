"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderValue: number | null;
  maxUses: number | null;
  expiresAt: string | null;
};

export function CouponEditForm({ coupon, onDone }: { coupon: Coupon; onDone: () => void }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [code, setCode] = useState(coupon.code);
  const [type, setType] = useState<"percent" | "fixed">(coupon.type as "percent" | "fixed");
  const [value, setValue] = useState(String(coupon.value));
  const [minOrderValue, setMinOrderValue] = useState(
    coupon.minOrderValue ? String(coupon.minOrderValue) : ""
  );
  const [maxUses, setMaxUses] = useState(coupon.maxUses ? String(coupon.maxUses) : "");
  const [expiresAt, setExpiresAt] = useState(
    coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : ""
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          type,
          value: Number(value.replace(",", ".")),
          minOrderValue: minOrderValue ? Number(minOrderValue.replace(",", ".")) : null,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível salvar o cupom.");
      router.refresh();
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-col gap-3 rounded-lg border border-[#e8d9c8] bg-[#fdf8f2] p-3"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-[#5c4630]">Código</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-[#5c4630]">Tipo de desconto</label>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              onClick={() => setType("percent")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
                type === "percent"
                  ? "border-[#7a4a2b] bg-[#f3e6d8] text-[#7a4a2b]"
                  : "border-[#e8d9c8] text-[#7a6249]"
              }`}
            >
              % Porcentagem
            </button>
            <button
              type="button"
              onClick={() => setType("fixed")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
                type === "fixed"
                  ? "border-[#7a4a2b] bg-[#f3e6d8] text-[#7a4a2b]"
                  : "border-[#e8d9c8] text-[#7a6249]"
              }`}
            >
              R$ Fixo
            </button>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-[#5c4630]">
            Valor do desconto {type === "percent" ? "(%)" : "(R$)"}
          </label>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="text-sm font-medium text-[#5c4630]">
            Valor mínimo do pedido (R$, opcional)
          </label>
          <input
            value={minOrderValue}
            onChange={(e) => setMinOrderValue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-[#5c4630]">Limite de usos (opcional)</label>
          <input
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Vazio = sem limite"
            className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-[#5c4630]">Expira em (opcional)</label>
          <input
            type="date"
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#7a4a2b] px-5 py-2 text-sm font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
        >
          {loading ? "Salvando..." : "Salvar"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border border-[#e8d9c8] px-5 py-2 text-sm text-[#7a6249] hover:bg-[#f3e6d8]"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
