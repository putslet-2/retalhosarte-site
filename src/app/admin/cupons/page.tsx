import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { CouponForm } from "@/components/admin/CouponForm";
import { CouponActions } from "@/components/admin/CouponActions";
import { formatPrice } from "@/data/product-types";

export const dynamic = "force-dynamic";

export default async function AdminCuponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <AdminNav />
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Cupons de desconto</h1>
      <p className="mt-1 text-sm text-[#7a6249]">
        {coupons.length} cupom{coupons.length === 1 ? "" : "ns"} cadastrado
        {coupons.length === 1 ? "" : "s"}
      </p>

      <CouponForm />

      <ul className="mt-6 flex flex-col gap-3">
        {coupons.map((c) => {
          const expired = c.expiresAt ? c.expiresAt < new Date() : false;
          const usedUp = c.maxUses !== null && c.usedCount >= c.maxUses;
          return (
            <li
              key={c.id}
              className="flex flex-col gap-3 rounded-xl border border-[#e8d9c8] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#5c4630]">{c.code}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      c.active && !expired && !usedUp
                        ? "bg-[#f3e6d8] text-[#7a4a2b]"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {!c.active
                      ? "Desativado"
                      : expired
                        ? "Expirado"
                        : usedUp
                          ? "Limite atingido"
                          : "Ativo"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#7a6249]">
                  {c.type === "percent" ? `${c.value}% de desconto` : `${formatPrice(c.value)} de desconto`}
                  {c.minOrderValue ? ` · acima de ${formatPrice(c.minOrderValue)}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-[#a08769]">
                  Usado {c.usedCount}
                  {c.maxUses !== null ? ` de ${c.maxUses}` : ""} vez{c.usedCount === 1 ? "" : "es"}
                  {c.expiresAt ? ` · expira em ${c.expiresAt.toLocaleDateString("pt-BR")}` : ""}
                </p>
              </div>
              <CouponActions couponId={c.id} active={c.active} />
            </li>
          );
        })}

        {coupons.length === 0 && (
          <p className="text-sm text-[#a08769]">Nenhum cupom criado ainda.</p>
        )}
      </ul>
    </div>
  );
}
