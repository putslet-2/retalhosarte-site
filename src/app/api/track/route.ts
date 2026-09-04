import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  let body: { path?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const path = body.path;
  if (!path || typeof path !== "string" || path.length > 300) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Nunca deixa uma falha aqui quebrar a navegação do site — é só uma
  // contagem, não é crítico.
  try {
    await prisma.pageView.create({ data: { path } });
  } catch (error) {
    console.error("[track] erro ao registrar visita:", error);
  }

  return NextResponse.json({ ok: true });
}
