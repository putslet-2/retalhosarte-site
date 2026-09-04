import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendPromotionalEmails } from "@/lib/email";
import { formatPrice } from "@/data/product-types";

// Mesmo valor usado no carrinho/checkout pra frete grátis (promoção de
// inauguração) — se esse número mudar lá, muda aqui também.
const FREE_SHIPPING_THRESHOLD = 350;

/** Chamado pelo Vercel Cron (ver vercel.json) toda sexta às 14h (horário de
 * Brasília). Manda um e-mail de novidades/cupons pra todo cliente
 * cadastrado — não precisa de ação manual no admin. */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const customers = await prisma.customer.findMany({ select: { email: true } });
  if (customers.length === 0) {
    return NextResponse.json({ sent: 0, failed: 0, note: "Nenhum cliente cadastrado ainda." });
  }

  const now = new Date();
  const coupons = await prisma.coupon.findMany({
    where: {
      active: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
  });
  const usableCoupons = coupons.filter((c) => c.maxUses === null || c.usedCount < c.maxUses);

  const couponLines = usableCoupons.map((c) => {
    const discount =
      c.type === "percent" ? `${c.value}% de desconto` : `${formatPrice(c.value)} de desconto`;
    const min = c.minOrderValue ? ` em compras acima de ${formatPrice(c.minOrderValue)}` : "";
    return `🎟️ Use o cupom ${c.code} e ganhe ${discount}${min}.`;
  });

  const message = [
    "Passando pra lembrar de dar uma olhadinha nas novidades da Retalhos Arte! 🧶",
    ...couponLines,
    `Compras acima de ${formatPrice(FREE_SHIPPING_THRESHOLD)} em produtos ganham frete grátis.`,
    "Todas as peças são feitas à mão, com muito carinho, sob encomenda.",
  ].join("\n");

  try {
    const result = await sendPromotionalEmails(
      customers.map((c) => c.email),
      "Novidades e cupons de desconto — Retalhos Arte 🎁",
      message
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Erro no envio semanal de e-mail promocional:", error);
    const msg = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
