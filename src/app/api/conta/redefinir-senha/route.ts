import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { consumePasswordResetToken } from "@/lib/customer-auth";

export async function POST(request: Request) {
  let body: { token?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { token, password } = body;
  if (!token || !password || password.length < 6) {
    return NextResponse.json(
      { error: "Link inválido ou senha muito curta (mínimo 6 caracteres)." },
      { status: 400 }
    );
  }

  const result = await consumePasswordResetToken(token);
  if (!result) {
    return NextResponse.json(
      { error: "Esse link expirou ou já foi usado. Peça um novo." },
      { status: 400 }
    );
  }

  await prisma.customer.update({
    where: { id: result.customerId },
    data: { passwordHash: hashPassword(password) },
  });

  return NextResponse.json({ ok: true });
}
