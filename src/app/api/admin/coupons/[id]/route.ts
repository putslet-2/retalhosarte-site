import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type CouponUpdateInput = {
  active?: boolean;
  code?: string;
  type?: "percent" | "fixed";
  value?: number;
  minOrderValue?: number | null;
  maxUses?: number | null;
  expiresAt?: string | null;
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  let body: CouponUpdateInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};

  if (body.active !== undefined) {
    if (typeof body.active !== "boolean") {
      return NextResponse.json({ error: "Campo 'active' inválido." }, { status: 400 });
    }
    data.active = body.active;
  }

  if (body.code !== undefined) {
    const code = body.code.trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Informe o código do cupom." }, { status: 400 });
    }
    const existing = await prisma.coupon.findUnique({ where: { code } });
    if (existing && existing.id !== id) {
      return NextResponse.json({ error: "Já existe um cupom com esse código." }, { status: 400 });
    }
    data.code = code;
  }

  if (body.type !== undefined) {
    if (body.type !== "percent" && body.type !== "fixed") {
      return NextResponse.json({ error: "Tipo de desconto inválido." }, { status: 400 });
    }
    data.type = body.type;
  }

  if (body.value !== undefined) {
    if (!Number.isFinite(body.value) || body.value <= 0) {
      return NextResponse.json({ error: "Valor do desconto inválido." }, { status: 400 });
    }
    const type = (body.type ?? data.type) as string | undefined;
    if (type === "percent" && body.value > 100) {
      return NextResponse.json(
        { error: "Desconto em porcentagem não pode passar de 100%." },
        { status: 400 }
      );
    }
    data.value = body.value;
  }

  if (body.minOrderValue !== undefined) data.minOrderValue = body.minOrderValue || null;
  if (body.maxUses !== undefined) data.maxUses = body.maxUses || null;
  if (body.expiresAt !== undefined) data.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nada para atualizar." }, { status: 400 });
  }

  const coupon = await prisma.coupon.update({ where: { id }, data });
  return NextResponse.json({ coupon });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.coupon.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
