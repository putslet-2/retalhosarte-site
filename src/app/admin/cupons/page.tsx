import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { CouponForm } from "@/components/admin/CouponForm";
import { CouponRow } from "@/components/admin/CouponRow";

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
        {coupons.map((c) => (
          <CouponRow
            key={c.id}
            coupon={{
              id: c.id,
              code: c.code,
              type: c.type,
              value: c.value,
              minOrderValue: c.minOrderValue,
              active: c.active,
              maxUses: c.maxUses,
              usedCount: c.usedCount,
              expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
            }}
          />
        ))}

        {coupons.length === 0 && (
          <p className="text-sm text-[#a08769]">Nenhum cupom criado ainda.</p>
        )}
      </ul>
    </div>
  );
}
