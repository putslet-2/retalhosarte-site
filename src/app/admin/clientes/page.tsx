import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { CustomerCampaignPanel } from "@/components/admin/CustomerCampaignPanel";

export const dynamic = "force-dynamic";

export default async function AdminClientesPage() {
  const customers = await prisma.customer.findMany({
    include: { orders: { select: { status: true, totalAmount: true } } },
    orderBy: { createdAt: "desc" },
  });

  const rows = customers.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    createdAt: c.createdAt.toISOString(),
    orderCount: c.orders.length,
    totalSpent: c.orders
      .filter((o) => o.status === "approved")
      .reduce((sum, o) => sum + o.totalAmount, 0),
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <AdminNav />
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Clientes</h1>
      <p className="mt-1 text-sm text-[#7a6249]">
        {rows.length} cliente{rows.length === 1 ? "" : "s"} cadastrado{rows.length === 1 ? "" : "s"}
      </p>

      <CustomerCampaignPanel customers={rows} />
    </div>
  );
}
