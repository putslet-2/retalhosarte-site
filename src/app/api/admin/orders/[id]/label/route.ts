import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { purchaseShippingLabel, type ShippingPackage } from "@/lib/melhorenvio";

const SERVICE_IDS: Record<string, number> = { PAC: 1, SEDEX: 2 };

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: { customer: true, items: { include: { product: true } } },
  });
  if (!order) {
    return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });
  }
  if (order.trackingCode) {
    return NextResponse.json({ error: "Esse pedido já tem etiqueta gerada." }, { status: 400 });
  }
  if (
    !order.shippingCep ||
    !order.shippingStreet ||
    !order.shippingNumber ||
    !order.shippingNeighborhood ||
    !order.shippingCity ||
    !order.shippingState ||
    !order.shippingService
  ) {
    return NextResponse.json({ error: "Pedido sem endereço de entrega completo." }, { status: 400 });
  }

  const serviceId = SERVICE_IDS[order.shippingService];
  if (!serviceId) {
    return NextResponse.json(
      { error: `Serviço de frete desconhecido: ${order.shippingService}` },
      { status: 400 }
    );
  }

  const packages: ShippingPackage[] = order.items.map((item) => ({
    weightGrams: item.product?.weightGrams ?? 300,
    lengthCm: item.product?.lengthCm ?? 20,
    widthCm: item.product?.widthCm ?? 15,
    heightCm: item.product?.heightCm ?? 15,
    quantity: item.quantity,
    insuranceValue: item.price,
  }));

  try {
    const result = await purchaseShippingLabel({
      serviceId,
      packages,
      to: {
        name: order.customer.name,
        phone: order.customer.phone,
        email: order.customer.email,
        cep: order.shippingCep,
        street: order.shippingStreet,
        number: order.shippingNumber,
        complement: order.shippingComplement ?? undefined,
        neighborhood: order.shippingNeighborhood,
        city: order.shippingCity,
        state: order.shippingState,
      },
      orderId: order.id,
    });

    await prisma.order.update({
      where: { id: order.id },
      data: {
        melhorEnvioOrderId: result.melhorEnvioOrderId,
        trackingCode: result.trackingCode,
        labelUrl: result.labelUrl,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erro ao comprar etiqueta Melhor Envio:", error);
    const message = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
