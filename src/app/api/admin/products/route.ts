import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/slug";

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

async function uniqueSlug(base: string): Promise<string> {
  let slug = base;
  let suffix = 2;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${base}-${suffix}`;
    suffix++;
  }
  return slug;
}

export async function POST(request: Request) {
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

  const baseSlug = slugify(body.title);
  if (!baseSlug) {
    return NextResponse.json({ error: "Título inválido." }, { status: 400 });
  }
  const slug = await uniqueSlug(baseSlug);

  const product = await prisma.product.create({
    data: {
      slug,
      title: body.title,
      category: body.category,
      description: body.description,
      priceFrom: body.price,
      priceTo: body.price,
      costPrice: body.costPrice || null,
      laborHours: body.laborHours || null,
      mlItemId: `CUSTOM-${slug}`,
      image: body.image,
      weightGrams: body.weightGrams || 300,
      lengthCm: body.lengthCm || 20,
      widthCm: body.widthCm || 15,
      heightCm: body.heightCm || 15,
      images: {
        create: body.images.map((url, order) => ({ url, order })),
      },
    },
  });

  return NextResponse.json({ id: product.id, slug: product.slug });
}
