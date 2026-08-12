import "server-only";
import { prisma } from "@/lib/db";

export type CouponResult =
  | { valid: true; code: string; type: "percent" | "fixed"; value: number; discountAmount: number }
  | { valid: false; error: string };

/** Valida um cupom contra o subtotal do carrinho. Sempre recalcula o desconto
 * no servidor — nunca confia num valor de desconto vindo do cliente. */
export async function validateCoupon(rawCode: string, subtotal: number): Promise<CouponResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { valid: false, error: "Digite um cupom." };

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.active) {
    return { valid: false, error: "Cupom inválido." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false, error: "Esse cupom expirou." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { valid: false, error: "Esse cupom já atingiu o limite de usos." };
  }
  if (coupon.minOrderValue !== null && subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      error: `Esse cupom vale só a partir de ${coupon.minOrderValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} em produtos.`,
    };
  }

  const rawDiscount =
    coupon.type === "percent" ? (subtotal * coupon.value) / 100 : coupon.value;
  const discountAmount = Math.min(Math.max(rawDiscount, 0), subtotal);

  return {
    valid: true,
    code: coupon.code,
    type: coupon.type as "percent" | "fixed",
    value: coupon.value,
    discountAmount: Math.round(discountAmount * 100) / 100,
  };
}

export async function incrementCouponUsage(code: string): Promise<void> {
  await prisma.coupon.update({
    where: { code },
    data: { usedCount: { increment: 1 } },
  });
}
