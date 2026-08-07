import { NextResponse } from "next/server";
import { resolveCartKey } from "@/data/products";
import { calculateShipping, type ShippingPackage } from "@/lib/melhorenvio";

type ShippingCalculateRequest = {
  cep: string;
  items: { key: string; quantity: number }[];
};

export async function POST(request: Request) {
  let body: ShippingCalculateRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { cep, items } = body;
  const cleanCep = cep?.replace(/\D/g, "");
  if (!cleanCep || cleanCep.length !== 8) {
    return NextResponse.json({ error: "CEP inválido." }, { status: 400 });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
  }

  const packages: ShippingPackage[] = [];
  for (const item of items) {
    const resolved = await resolveCartKey(item.key);
    if (!resolved) {
      return NextResponse.json(
        { error: `Produto não encontrado: ${item.key}` },
        { status: 400 }
      );
    }
    packages.push({
      weightGrams: resolved.weightGrams,
      lengthCm: resolved.lengthCm,
      widthCm: resolved.widthCm,
      heightCm: resolved.heightCm,
      quantity: item.quantity,
      insuranceValue: resolved.price,
    });
  }

  try {
    const quotes = await calculateShipping(cleanCep, packages);
    if (quotes.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma opção de frete disponível para esse CEP." },
        { status: 422 }
      );
    }
    return NextResponse.json({ quotes });
  } catch (error) {
    console.error("Erro ao calcular frete:", error);
    const message = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
