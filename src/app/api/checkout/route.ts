import { NextResponse } from "next/server";
import { Preference } from "mercadopago";
import { getMercadoPagoClient, getSiteUrl } from "@/lib/mercadopago";
import { resolveCartKey } from "@/data/products";
import { validateCoupon, incrementCouponUsage } from "@/lib/coupons";
import { prisma } from "@/lib/db";
import { calculateShipping, type ShippingPackage } from "@/lib/melhorenvio";
import { hashPassword, verifyPassword } from "@/lib/password";
import { CUSTOMER_SESSION_COOKIE, createCustomerSession } from "@/lib/customer-auth";

// Promoção de inauguração: frete grátis a partir desse valor em produtos
// (depois do desconto de cupom, se tiver).
const FREE_SHIPPING_THRESHOLD = 350;

type CheckoutRequestItem = { key: string; quantity: number };
type CheckoutShipping = {
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
  service: string;
  serviceId: number;
};
type CheckoutRequest = {
  items: CheckoutRequestItem[];
  buyer: { name: string; email: string; phone: string; password: string };
  couponCode?: string;
  shipping: CheckoutShipping;
};

export async function POST(request: Request) {
  let body: CheckoutRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { items, buyer, couponCode, shipping } = body;

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Carrinho vazio." }, { status: 400 });
  }
  if (!buyer?.name || !buyer?.email || !buyer?.phone || !buyer?.password) {
    return NextResponse.json({ error: "Dados do comprador incompletos." }, { status: 400 });
  }
  if (buyer.password.length < 6) {
    return NextResponse.json(
      { error: "A senha precisa ter pelo menos 6 caracteres." },
      { status: 400 }
    );
  }

  const email = buyer.email.trim().toLowerCase();
  const existingCustomer = await prisma.customer.findUnique({ where: { email } });
  if (existingCustomer?.passwordHash && !verifyPassword(buyer.password, existingCustomer.passwordHash)) {
    return NextResponse.json(
      {
        error:
          'Esse e-mail já tem uma conta. Senha incorreta — se esqueceu, use "Esqueci minha senha" em /conta/login.',
      },
      { status: 401 }
    );
  }
  const isPickup = shipping?.service === "RETIRADA";
  if (
    !isPickup &&
    (!shipping?.cep ||
      !shipping.street ||
      !shipping.number ||
      !shipping.neighborhood ||
      !shipping.city ||
      !shipping.state ||
      !shipping.service ||
      !Number.isFinite(shipping.serviceId))
  ) {
    return NextResponse.json({ error: "Endereço de entrega/frete incompleto." }, { status: 400 });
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

  // O frete nunca é confiado do cliente — recalcula a partir do CEP e dos
  // itens reais, igual já é feito com o preço de cada produto. Retirada em
  // mãos não passa pelos Correios, então não tem custo nem recálculo.
  let shippingCost: number;
  if (isPickup) {
    shippingCost = 0;
  } else {
    const packages: ShippingPackage[] = resolvedItems.map((i) => ({
      weightGrams: i.weightGrams,
      lengthCm: i.lengthCm,
      widthCm: i.widthCm,
      heightCm: i.heightCm,
      quantity: i.quantity,
      insuranceValue: i.price,
    }));
    try {
      const quotes = await calculateShipping(shipping.cep, packages);
      const match = quotes.find((q) => q.serviceId === shipping.serviceId);
      if (!match) {
        return NextResponse.json(
          { error: "Opção de frete não disponível mais para esse CEP. Recalcule o frete." },
          { status: 400 }
        );
      }
      shippingCost = match.price;
    } catch (error) {
      console.error("Erro ao recalcular frete no checkout:", error);
      return NextResponse.json({ error: "Não foi possível confirmar o frete." }, { status: 500 });
    }
  }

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

  const productTotal = Math.max(subtotal - discountAmount, 0);
  if (productTotal >= FREE_SHIPPING_THRESHOLD) {
    shippingCost = 0;
  }

  const totalAmount = productTotal + shippingCost;
  const discountRatio = subtotal > 0 ? discountAmount / subtotal : 0;

  const customer = await prisma.customer.upsert({
    where: { email },
    update: {
      name: buyer.name,
      phone: buyer.phone,
      passwordHash: existingCustomer?.passwordHash ?? hashPassword(buyer.password),
    },
    create: {
      name: buyer.name,
      email,
      phone: buyer.phone,
      passwordHash: hashPassword(buyer.password),
    },
  });

  const order = await prisma.order.create({
    data: {
      customerId: customer.id,
      totalAmount,
      couponCode: validCouponCode,
      discountAmount,
      status: "pending",
      shippingCep: isPickup ? null : shipping.cep.replace(/\D/g, ""),
      shippingStreet: isPickup ? null : shipping.street,
      shippingNumber: isPickup ? null : shipping.number,
      shippingComplement: isPickup ? null : shipping.complement || null,
      shippingNeighborhood: isPickup ? null : shipping.neighborhood,
      shippingCity: isPickup ? null : shipping.city,
      shippingState: isPickup ? null : shipping.state,
      shippingService: isPickup ? "RETIRADA" : shipping.service,
      shippingCost,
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
        items: [
          ...resolvedItems.map((i) => ({
            id: i.mlItemId,
            title: i.optionLabel ? `${i.title} (${i.optionLabel})` : i.title,
            quantity: i.quantity,
            unit_price: Math.round(i.price * (1 - discountRatio) * 100) / 100,
            currency_id: "BRL",
          })),
          ...(shippingCost > 0
            ? [
                {
                  id: "frete",
                  title: `Frete (${shipping.service})`,
                  quantity: 1,
                  unit_price: Math.round(shippingCost * 100) / 100,
                  currency_id: "BRL" as const,
                },
              ]
            : []),
        ],
        payer: { name: buyer.name, email },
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

    const sessionToken = await createCustomerSession(customer.id);
    const jsonResponse = NextResponse.json({ initPoint });
    jsonResponse.cookies.set(CUSTOMER_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return jsonResponse;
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
