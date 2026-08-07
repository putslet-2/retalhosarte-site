import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createPasswordResetToken } from "@/lib/customer-auth";
import { sendPasswordResetEmail } from "@/lib/email";
import { getSiteUrl } from "@/lib/mercadopago";

// Sempre responde com a mesma mensagem de sucesso, exista ou não o e-mail —
// evita que alguém use esse formulário pra descobrir e-mails cadastrados.
const GENERIC_MESSAGE =
  "Se esse e-mail tiver uma conta, enviamos um link de redefinição de senha.";

export async function POST(request: Request) {
  let body: { email?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: "Informe o e-mail." }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({ where: { email } });
  if (customer?.passwordHash) {
    try {
      const token = await createPasswordResetToken(customer.id);
      const resetUrl = `${getSiteUrl()}/conta/redefinir-senha?token=${token}`;
      await sendPasswordResetEmail(customer.email, resetUrl);
    } catch (error) {
      // Não expõe a falha de envio pra fora — se retornasse erro só quando o
      // e-mail existe, alguém poderia usar isso pra descobrir quem tem conta.
      console.error("Erro ao enviar e-mail de redefinição de senha:", error);
    }
  }

  return NextResponse.json({ message: GENERIC_MESSAGE });
}
