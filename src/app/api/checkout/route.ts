import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { getMercadoPagoClient, getSiteUrl } from "@/lib/mercadopago";
import { resolveCartKey } from "@/data/products";

type CheckoutRequestItem = { key: string; quantity: number };
type CheckoutRequest = {
  items: CheckoutRequestItem[];
  buyer: { name: string; email: string; phone: string };
};

export async function POST(request: Request) {
  let body: CheckoutRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { items, buyer } = body;

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
  }
  if (!buyer?.name || !buyer?.email || !buyer?.phone) {
    return NextResponse.json({ error: "Dados do comprador incompletos." }, { status: 400 });
  }

  const mpItems = [];
  for (const item of items) {
    if (!item.key || !Number.isInteger(item.quantity) || item.quantity < 1) {
      return NextResponse.json({ error: "Item de carrinho inválido." }, { status: 400 });
    }
    const resolved = resolveCartKey(item.key);
    if (!resolved) {
      return NextResponse.json(
        { error: `Produto não encontrado: ${item.key}` },
        { status: 400 }
      );
    }
    mpItems.push({
      id: resolved.mlItemId,
      title: resolved.optionLabel
        ? `${resolved.title} (${resolved.optionLabel})`
        : resolved.title,
      quantity: item.quantity,
      unit_price: resolved.price,
      currency_id: "BRL",
    });
  }

  const siteUrl = getSiteUrl();
  const accessToken = process.env.MP_ACCESS_TOKEN;

  try {
    const client = getMercadoPagoClient();
    const preference = new Preference(client);
    const response = await preference.create({
      body: {
        items: mpItems,
        payer: { name: buyer.name, email: buyer.email },
        external_reference: randomUUID(),
        back_urls: {
          success: `${siteUrl}/checkout/sucesso`,
          pending: `${siteUrl}/checkout/pendente`,
          failure: `${siteUrl}/checkout/falha`,
        },
        auto_return: "approved",
        notification_url: `${siteUrl}/api/webhook/mercadopago`,
        statement_descriptor: "RETALHOSARTE",
      },
    });

    const isTestCredential = accessToken?.startsWith("TEST-");
    const initPoint = isTestCredential ? response.sandbox_init_point : response.init_point;

    return NextResponse.json({ initPoint });
  } catch (error) {
    console.error("Erro ao criar preferência no Mercado Pago:", error);
    const message = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
