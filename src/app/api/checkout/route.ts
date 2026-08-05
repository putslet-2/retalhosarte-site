import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { getMercadoPagoClient, getSiteUrl } from "@/lib/mercadopago";
import { resolveCartKey } from "@/data/products";
import { validateCoupon, incrementCouponUsage } from "@/lib/coupons";
import { prisma } from "@/lib/db";

type CheckoutRequestItem = { key: string; quantity: number };
type CheckoutRequest = {
  items: CheckoutRequestItem[];
  buyer: { name: string; email: string; phone: string };
  couponCode?: string;
};

export async function POST(request: Request) {
  let body: CheckoutRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { items, buyer, couponCode } = body;

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
  }
  if (!buyer?.name || !buyer?.email || !buyer?.phone) {
    return NextResponse.json({ error: "Dados do comprador incompletos." }, { status: 400 });
  }

  const resolvedItems = [];
  for (const item of items) {
    if (!item.key || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return NextResponse.json({ error: "Item de carrinho inválido." }, { status: 400 });
    }
    const resolved = await resolveCartKey(item.key);
    if (!resolved) {
      return NextResponse.json(
        { error: `Produto não encontrado: ${item.key}` },
        { status: 400 }
      );
    }
    resolvedItems.push({ ...resolved, quantity: item.quantity });
  }

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  let discountAmount = 0;
  let validCouponCode: string | null = null;
  if (couponCode) {
    const result = await validateCoupon(couponCode, subtotal);
    if (!result.valid) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    discountAmount = result.discountAmount;
    validCouponCode = result.code;
  }

  const totalAmount = Math.max(subtotal - discountAmount, 0);
  const discountRatio = subtotal > 0 ? discountAmount / subtotal : 0;

  const customer = await prisma.customer.upsert({
    where: { email: buyer.email },
    update: { name: buyer.name, phone: buyer.phone },
    create: { name: buyer.name, email: buyer.email, phone: buyer.phone },
  });

  const order = await prisma.order.create({
    data: {
      customerId: customer.id,
      totalAmount,
      couponCode: validCouponCode,
      discountAmount,
      status: "pending",
      items: {
        create: resolvedItems.map((i) => ({
          productId: i.productId,
          title: i.title,
          optionLabel: i.optionLabel,
          price: i.price,
          quantity: i.quantity,
        })),
      },
    },
  });

  if (validCouponCode) {
    await incrementCouponUsage(validCouponCode);
  }

  const siteUrl = getSiteUrl();
  const accessToken = process.env.MP_ACCESS_TOKEN;

  // O Mercado Pago rejeita `auto_return` quando back_urls.success não é um
  // domínio público (ex: localhost em desenvolvimento) — nesse caso, ainda
  // mandamos os back_urls, só sem o retorno automático.
  const isPublicUrl = /^https?:\/\/(?!localhost|127\.0\.0\.1)/.test(siteUrl);

  try {
    const client = getMercadoPagoClient();
    const preference = new Preference(client);
    const response = await preference.create({
      body: {
        items: resolvedItems.map((i) => ({
          id: i.mlItemId,
          title: i.optionLabel ? `${i.title} (${i.optionLabel})` : i.title,
          quantity: i.quantity,
          unit_price: Math.round(i.price * (1 - discountRatio) * 100) / 100,
          currency_id: "BRL",
        })),
        payer: { name: buyer.name, email: buyer.email },
        external_reference: order.id,
        back_urls: {
          success: `${siteUrl}/checkout/sucesso`,
          pending: `${siteUrl}/checkout/pendente`,
          failure: `${siteUrl}/checkout/falha`,
        },
        ...(isPublicUrl ? { auto_return: "approved" as const } : {}),
        notification_url: isPublicUrl ? `${siteUrl}/api/webhook/mercadopago` : undefined,
        statement_descriptor: "RETALHOSARTE",
      },
    });

    await prisma.order.update({
      where: { id: order.id },
      data: { mpPreferenceId: response.id },
    });

    const isTestCredential = accessToken?.startsWith("TEST-");
    const initPoint = isTestCredential ? response.sandbox_init_point : response.init_point;

    return NextResponse.json({ initPoint });
  } catch (error) {
    console.error("Erro ao criar preferência no Mercado Pago:", error);
    await prisma.order.update({ where: { id: order.id }, data: { status: "cancelled" } });
    const message =
      error instanceof Error
        ? error.message
        : typeof error === "object" && error && "message" in error
          ? String((error as { message: unknown }).message)
          : "Erro desconhecido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
