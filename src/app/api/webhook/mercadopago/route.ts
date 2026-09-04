import { NextResponse } from "next/server";
import { Payment } from "mercadopago";
import { getMercadoPagoClient } from "@/lib/mercadopago";
import { prisma } from "@/lib/db";
import { sendOrderConfirmationEmail, sendNewOrderNotificationToOwners } from "@/lib/email";

/**
 * Mercado Pago chama essa rota (IPN/webhook) quando o status de um pagamento muda.
 * Atualiza o pedido correspondente no banco (Order.status / Order.mpPaymentId) e,
 * na primeira vez que o pedido vira "approved", manda um e-mail de confirmação
 * pro cliente.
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
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { customer: true, items: true },
      });
      if (order) {
        const wasAlreadyApproved = order.status === "approved";
        await prisma.order.update({
          where: { id: orderId },
          data: { status: payment.status, mpPaymentId: String(payment.id) },
        });

        if (payment.status === "approved" && !wasAlreadyApproved) {
          const emailData = {
            customerName: order.customer.name,
            customerEmail: order.customer.email,
            orderId: order.id,
            items: order.items.map((i) => ({
              title: i.title,
              optionLabel: i.optionLabel,
              price: i.price,
              quantity: i.quantity,
            })),
            shippingCost: order.shippingCost,
            totalAmount: order.totalAmount,
            isPickup: order.shippingService === "RETIRADA",
            shippingStreet: order.shippingStreet ?? "",
            shippingNumber: order.shippingNumber ?? "",
            shippingComplement: order.shippingComplement,
            shippingNeighborhood: order.shippingNeighborhood ?? "",
            shippingCity: order.shippingCity ?? "",
            shippingState: order.shippingState ?? "",
            shippingCep: order.shippingCep ?? "",
          };

          try {
            await sendOrderConfirmationEmail(emailData);
          } catch (emailError) {
            // Não deixa falha de e-mail derrubar o webhook — o pedido já foi
            // atualizado, o pior caso aqui é só não mandar a confirmação.
            console.error("[mercadopago webhook] erro ao enviar e-mail de confirmação:", emailError);
          }

          try {
            await sendNewOrderNotificationToOwners({
              ...emailData,
              customerPhone: order.customer.phone,
            });
          } catch (emailError) {
            console.error("[mercadopago webhook] erro ao avisar dona do pedido novo:", emailError);
          }
        }
      } else {
        console.warn(`[mercadopago webhook] pedido não encontrado: ${orderId}`);
      }
    }
  } catch (error) {
    console.error("[mercadopago webhook] erro ao buscar pagamento:", error);
  }

  return NextResponse.json({ received: true });
}
