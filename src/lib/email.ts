import "server-only";
import { Resend } from "resend";

function getClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY não configurado. Defina-o em .env.local.");
  }
  return new Resend(apiKey);
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL || "Retalhos Arte <onboarding@resend.dev>";
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const resend = getClient();
  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to,
    subject: "Redefinir sua senha — Retalhos Arte",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #5c4630;">Redefinir sua senha</h2>
        <p>Recebemos um pedido pra redefinir a senha da sua conta na Retalhos Arte.</p>
        <p>
          <a href="${resetUrl}" style="display: inline-block; background: #7a4a2b; color: #fdf8f2; padding: 12px 24px; border-radius: 999px; text-decoration: none;">
            Criar nova senha
          </a>
        </p>
        <p style="color: #7a6249; font-size: 14px;">
          Esse link expira em 1 hora. Se você não pediu isso, pode ignorar este e-mail.
        </p>
      </div>
    `,
  });
  if (error) {
    throw new Error(`Erro ao enviar e-mail: ${error.message}`);
  }
}

const BATCH_SIZE = 100; // limite da API de batch da Resend

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

/** Manda um e-mail de promoção pra vários clientes de uma vez (um e-mail por
 * pessoa, não em cópia). Retorna quantos foram enviados com sucesso. */
export async function sendPromotionalEmails(
  recipients: string[],
  subject: string,
  message: string
): Promise<{ sent: number; failed: number }> {
  const resend = getClient();
  const from = getFromAddress();

  const html = `
    <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #5c4630;">
      ${message
        .split("\n")
        .filter((line) => line.trim())
        .map((line) => `<p>${line}</p>`)
        .join("\n")}
      <p style="color: #a08769; font-size: 12px; margin-top: 24px; border-top: 1px solid #e8d9c8; padding-top: 12px;">
        Você recebeu esse e-mail por já ter comprado na Retalhos Arte. Se
        preferir não receber novidades por e-mail, é só responder avisando.
      </p>
    </div>
  `;

  let sent = 0;
  let failed = 0;

  for (const batch of chunk(recipients, BATCH_SIZE)) {
    const { data, error } = await resend.batch.send(
      batch.map((to) => ({ from, to, subject, html }))
    );
    if (error) {
      failed += batch.length;
      continue;
    }
    sent += data?.data?.length ?? batch.length;
    failed += batch.length - (data?.data?.length ?? batch.length);
  }

  return { sent, failed };
}
