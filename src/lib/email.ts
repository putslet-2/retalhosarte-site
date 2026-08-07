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
