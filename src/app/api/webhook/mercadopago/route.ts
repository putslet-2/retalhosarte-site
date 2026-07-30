import { NextResponse } from "next/server";
import { Payment } from "mercadopago";
import { getMercadoPagoClient } from "@/lib/mercadopago";
import { prisma } from "@/lib/db";

/**
 * Mercado Pago chama essa rota (IPN/webhook) quando o status de um pagamento muda.
 * Atualiza o pedido correspondente no banco (Order.status / Order.mpPaymentId).
 * Antes de operar de verdade, vale trocar/complementar isso com uma notificação
 * real (e-mail, WhatsApp) — veja o README para sugestões.
 */
export async function POST(request: Request) {
  const url = new URL(request.url);
  const topic = url.searchParams.get("topic") ?? url.searchParams.get("type");
  const paymentId = url.searchParams.get("id") ?? url.searchParams.get("data.id");

  if (topic !== "payment" || !paymentId) {
    return NextResponse.json({ received: true });
  }

  try {
    const client = getMercadoPagoClient();
    const payment = await new Payment(client).get({ id: paymentId });
    console.log("[mercadopago webhook] pagamento atualizado:", {
      id: payment.id,
      status: payment.status,
      status_detail: payment.status_detail,
      external_reference: payment.external_reference,
      payer_email: payment.payer?.email,
      transaction_amount: payment.transaction_amount,
    });

    const orderId = payment.external_reference;
    if (orderId && payment.status) {
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      if (order) {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: payment.status, mpPaymentId: String(payment.id) },
        });
      } else {
        console.warn(`[mercadopago webhook] pedido não encontrado: ${orderId}`);
      }
    }
  } catch (error) {
    console.error("[mercadopago webhook] erro ao buscar pagamento:", error);
  }

  return NextResponse.json({ received: true });
}
