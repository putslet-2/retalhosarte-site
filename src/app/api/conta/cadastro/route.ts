import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { CUSTOMER_SESSION_COOKIE, createCustomerSession } from "@/lib/customer-auth";

export async function POST(request: Request) {
  let body: { name?: string; email?: string; phone?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  const phone = body.phone?.trim();
  const password = body.password;

  if (!name || !email || !phone || !password) {
    return NextResponse.json({ error: "Preencha todos os campos." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json(
      { error: "A senha precisa ter pelo menos 6 caracteres." },
      { status: 400 }
    );
  }

  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing?.passwordHash) {
    return NextResponse.json(
      { error: "Já existe uma conta com esse e-mail. Faça login em vez de criar uma nova." },
      { status: 409 }
    );
  }

  const customer = existing
    ? await prisma.customer.update({
        where: { email },
        data: { name, phone, passwordHash: hashPassword(password) },
      })
    : await prisma.customer.create({
        data: { name, email, phone, passwordHash: hashPassword(password) },
      });

  const token = await createCustomerSession(customer.id);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
