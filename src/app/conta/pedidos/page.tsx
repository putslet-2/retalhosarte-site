import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatPrice } from "@/data/product-types";
import { getCurrentCustomer } from "@/lib/customer-dal";
import { LogoutButton } from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando pagamento",
  approved: "Pago",
  rejected: "Recusado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

export default async function MeusPedidosPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/conta/login");

  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Meus pedidos</h1>
          <p className="text-sm text-[#7a6249]">Olá, {customer.name}</p>
        </div>
        <LogoutButton />
      </div>

      <ul className="mt-6 flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id} className="rounded-xl border border-[#e8d9c8] bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#f3e6d8] px-2 py-0.5 text-xs text-[#7a4a2b]">
                  {STATUS_LABEL[order.status] ?? order.status}
                </span>
                <p className="mt-1 text-xs text-[#a08769]">
                  {new Date(order.createdAt).toLocaleString("pt-BR")}
                </p>
              </div>
              <span className="text-lg font-semibold text-[#5c4630]">
                {formatPrice(order.totalAmount)}
              </span>
            </div>

            <ul className="mt-3 flex flex-col gap-1 border-t border-[#e8d9c8] pt-3 text-sm text-[#7a6249]">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between">
                  <span>
                    {item.quantity}x {item.title}
                    {item.optionLabel ? ` (${item.optionLabel})` : ""}
                  </span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {order.trackingCode && (
              <p className="mt-3 border-t border-[#e8d9c8] pt-3 text-sm text-[#5c4630]">
                Rastreio: <span className="font-medium">{order.trackingCode}</span>
                {order.labelUrl && (
                  <>
                    {" "}
                    ·{" "}
                    <a href={order.labelUrl} target="_blank" rel="noreferrer" className="text-[#7a4a2b] hover:underline">
                      ver etiqueta
                    </a>
                  </>
                )}
              </p>
            )}
          </li>
        ))}

        {orders.length === 0 && (
          <p className="text-sm text-[#a08769]">Você ainda não fez nenhum pedido.</p>
        )}
      </ul>
    </div>
  );
}
