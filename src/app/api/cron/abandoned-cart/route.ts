import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendAbandonedCartEmail } from "@/lib/email";

const HOUR_MS = 60 * 60 * 1000;

// Só manda pra pedidos com pelo menos 2h (dá tempo da pessoa terminar
// sozinha) e no máximo 7 dias (depois disso não faz mais sentido).
const MIN_AGE_MS = 2 * HOUR_MS;
const MAX_AGE_MS = 7 * 24 * HOUR_MS;

/** Chamado pelo Vercel Cron (ver vercel.json) uma vez por dia. Manda um
 * lembrete pra quem começou a comprar e não terminou. */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const now = Date.now();
  const orders = await prisma.order.findMany({
    where: {
      status: { in: ["pending", "rejected"] },
      abandonedCartEmailSentAt: null,
      createdAt: { lte: new Date(now - MIN_AGE_MS), gte: new Date(now - MAX_AGE_MS) },
    },
    include: { customer: true, items: { include: { product: true } } },
  });

  let sent = 0;
  let failed = 0;

  for (const order of orders) {
    try {
      await sendAbandonedCartEmail({
        customerName: order.customer.name,
        customerEmail: order.customer.email,
        orderId: order.id,
        wasRejected: order.status === "rejected",
        items: order.items.map((i) => ({
          title: i.title,
          optionLabel: i.optionLabel,
          slug: i.product?.slug ?? null,
        })),
      });
      await prisma.order.update({
        where: { id: order.id },
        data: { abandonedCartEmailSentAt: new Date() },
      });
      sent++;
    } catch (error) {
      console.error(`[cron abandoned-cart] erro ao enviar pro pedido ${order.id}:`, error);
      failed++;
    }
  }

  return NextResponse.json({ sent, failed, checked: orders.length });
}
