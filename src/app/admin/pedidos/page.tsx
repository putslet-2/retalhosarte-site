import { prisma } from "@/lib/db";
import { formatPrice } from "@/data/product-types";
import { GenerateLabelButton } from "@/components/admin/GenerateLabelButton";
import { AdminNav } from "@/components/admin/AdminNav";

// Lista pedidos ao vivo — nunca deve ser pré-renderizada estaticamente no build.
export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, string> = {
  pending: "Pendente",
  approved: "Pago",
  rejected: "Recusado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { customer: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <AdminNav />
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Pedidos</h1>

      <ul className="mt-6 flex flex-col gap-4">
        {orders.map((order) => (
          <li key={order.id} className="rounded-xl border border-[#e8d9c8] bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#5c4630]">{order.customer.name}</span>
                  <span className="rounded-full bg-[#f3e6d8] px-2 py-0.5 text-xs text-[#7a4a2b]">
                    {STATUS_LABEL[order.status] ?? order.status}
                  </span>
                </div>
                <p className="text-xs text-[#a08769]">
                  {order.customer.email} · {order.customer.phone}
                </p>
                <p className="mt-1 text-xs text-[#a08769]">
                  {new Date(order.createdAt).toLocaleString("pt-BR")}
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-semibold text-[#5c4630]">
                  {formatPrice(order.totalAmount)}
                </span>
                {order.shippingService === "RETIRADA" ? (
                  <p className="text-xs text-[#a08769]">Retirada em mãos</p>
                ) : (
                  order.shippingService && (
                    <p className="text-xs text-[#a08769]">
                      Frete {order.shippingService}: {formatPrice(order.shippingCost)}
                    </p>
                  )
                )}
              </div>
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

            {order.shippingStreet && (
              <p className="mt-3 border-t border-[#e8d9c8] pt-3 text-sm text-[#7a6249]">
                {order.shippingStreet}, {order.shippingNumber}
                {order.shippingComplement ? ` — ${order.shippingComplement}` : ""} ·{" "}
                {order.shippingNeighborhood} · {order.shippingCity}/{order.shippingState} · CEP{" "}
                {order.shippingCep}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-[#e8d9c8] pt-3">
              {order.shippingService === "RETIRADA" ? (
                <span className="text-sm text-[#5c4630]">
                  Retirada em mãos — combine local e horário com o cliente.
                </span>
              ) : order.trackingCode ? (
                <div className="text-sm text-[#5c4630]">
                  <p>
                    Rastreio: <span className="font-medium">{order.trackingCode}</span>
                  </p>
                  {order.labelUrl && (
                    <a
                      href={order.labelUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#7a4a2b] hover:underline"
                    >
                      Ver/imprimir etiqueta →
                    </a>
                  )}
                </div>
              ) : order.status === "approved" ? (
                <GenerateLabelButton orderId={order.id} />
              ) : (
                <span className="text-xs text-[#a08769]">
                  Etiqueta disponível depois que o pagamento for aprovado.
                </span>
              )}
            </div>
          </li>
        ))}

        {orders.length === 0 && (
          <p className="text-sm text-[#a08769]">Nenhum pedido ainda.</p>
        )}
      </ul>
    </div>
  );
}
