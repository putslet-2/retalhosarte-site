import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendPromotionalEmails } from "@/lib/email";

type CampaignRequest = {
  customerIds: string[];
  subject: string;
  message: string;
};

export async function POST(request: Request) {
  let body: CampaignRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }

  const { customerIds, subject, message } = body;
  if (!Array.isArray(customerIds) || customerIds.length === 0) {
    return NextResponse.json({ error: "Selecione pelo menos um cliente." }, { status: 400 });
  }
  if (!subject?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "Preencha o assunto e a mensagem." }, { status: 400 });
  }

  const customers = await prisma.customer.findMany({
    where: { id: { in: customerIds } },
    select: { email: true },
  });
  if (customers.length === 0) {
    return NextResponse.json({ error: "Nenhum cliente encontrado." }, { status: 400 });
  }

  try {
    const result = await sendPromotionalEmails(
      customers.map((c) => c.email),
      subject,
      message
    );
    return NextResponse.json(result);
  } catch (error) {
    console.error("Erro ao enviar campanha de e-mail:", error);
    const msg = error instanceof Error ? error.message : "Erro desconhecido.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
