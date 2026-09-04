import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type CouponInput = {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrderValue?: number | null;
  maxUses?: number | null;
  expiresAt?: string | null;
};

export async function GET() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(request: Request) {
  let body: CouponInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const code = body.code?.trim().toUpperCase();
  if (!code) {
    return NextResponse.json({ error: "Informe o código do cupom." }, { status: 400 });
  }
  if (body.type !== "percent" && body.type !== "fixed") {
    return NextResponse.json({ error: "Tipo de desconto inválido." }, { status: 400 });
  }
  if (!Number.isFinite(body.value) || body.value <= 0) {
    return NextResponse.json({ error: "Valor do desconto inválido." }, { status: 400 });
  }
  if (body.type === "percent" && body.value > 100) {
    return NextResponse.json({ error: "Desconto em porcentagem não pode passar de 100%." }, { status: 400 });
  }

  const existing = await prisma.coupon.findUnique({ where: { code } });
  if (existing) {
    return NextResponse.json({ error: "Já existe um cupom com esse código." }, { status: 400 });
  }

  const coupon = await prisma.coupon.create({
    data: {
      code,
      type: body.type,
      value: body.value,
      minOrderValue: body.minOrderValue || null,
      maxUses: body.maxUses || null,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
    },
  });

  return NextResponse.json({ id: coupon.id });
}
