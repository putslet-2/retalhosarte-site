import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

type ProductInput = {
  title: string;
  category: string;
  description: string;
  costPrice?: number;
  laborHours?: number;
  price: number;
  weightGrams?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  image: string;
  images: string[];
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: ProductInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  if (!body.title || !body.category || !body.description || !body.image) {
    return NextResponse.json(
      { error: "Preencha título, categoria, descrição e foto de capa." },
      { status: 400 }
    );
  }
  if (!Number.isFinite(body.price) || body.price <= 0) {
    return NextResponse.json({ error: "Preço inválido." }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId: id } }),
    prisma.product.update({
      where: { id },
      data: {
        title: body.title,
        category: body.category,
        description: body.description,
        priceFrom: body.price,
        priceTo: body.price,
        costPrice: body.costPrice || null,
        laborHours: body.laborHours || null,
        image: body.image,
        weightGrams: body.weightGrams || 300,
        lengthCm: body.lengthCm || 20,
        widthCm: body.widthCm || 15,
        heightCm: body.heightCm || 15,
        images: {
          create: body.images.map((url, order) => ({ url, order })),
        },
      },
    }),
    // O formulário do admin só edita um preço só (sem variações por cor/tamanho).
    // Se o produto tiver variações antigas com preço próprio, sincroniza todas
    // com esse mesmo preço — senão a página do produto mostra o preço da
    // variação (desatualizado) em vez do preço editado aqui.
    prisma.productOption.updateMany({
      where: { productId: id },
      data: { price: body.price },
    }),
  ]);

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Produto não encontrado." }, { status: 404 });
  }

  const orderCount = await prisma.orderItem.count({ where: { productId: id } });
  if (orderCount > 0) {
    return NextResponse.json(
      {
        error:
          "Esse produto já tem pedidos associados e não pode ser excluído — edite e remova as fotos, ou mude a categoria pra escondê-lo, se preferir.",
      },
      { status: 400 }
    );
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
