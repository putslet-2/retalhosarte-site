import "server-only";
import { Resend } from "resend";
import { formatPrice } from "@/data/product-types";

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

export type OrderConfirmationData = {
  customerName: string;
  customerEmail: string;
  orderId: string;
  items: { title: string; optionLabel: string | null; price: number; quantity: number }[];
  shippingCost: number;
  totalAmount: number;
  isPickup: boolean;
  shippingStreet: string;
  shippingNumber: string;
  shippingComplement: string | null;
  shippingNeighborhood: string;
  shippingCity: string;
  shippingState: string;
  shippingCep: string;
};

export async function sendOrderConfirmationEmail(data: OrderConfirmationData): Promise<void> {
  const resend = getClient();

  const itemsHtml = data.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 6px 0; color: #5c4630;">
            ${item.quantity}x ${item.title}${item.optionLabel ? ` (${item.optionLabel})` : ""}
          </td>
          <td style="padding: 6px 0; text-align: right; color: #5c4630;">
            ${formatPrice(item.price * item.quantity)}
          </td>
        </tr>`
    )
    .join("");

  const cep = data.shippingCep.replace(/(\d{5})(\d{3})/, "$1-$2");

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: data.customerEmail,
    subject: "Pagamento confirmado — Retalhos Arte 🎉",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #5c4630;">
        <h2 style="color: #5c4630;">Pedido confirmado, ${data.customerName.split(" ")[0]}!</h2>
        <p>Recebemos seu pagamento e já vamos começar a fazer sua peça com carinho.</p>

        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          ${itemsHtml}
          <tr>
            <td style="padding: 6px 0; border-top: 1px solid #e8d9c8; color: #7a6249;">Frete</td>
            <td style="padding: 6px 0; border-top: 1px solid #e8d9c8; text-align: right; color: #7a6249;">
              ${data.shippingCost > 0 ? formatPrice(data.shippingCost) : "Grátis"}
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Total</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold;">
              ${formatPrice(data.totalAmount)}
            </td>
          </tr>
        </table>

        <p style="margin-top: 16px; color: #7a6249; font-size: 14px;">
          ${
            data.isPickup
              ? "Retirada em mãos — vamos combinar o local e horário com você pelo WhatsApp."
              : `Entrega em: ${data.shippingStreet}, ${data.shippingNumber}
          ${data.shippingComplement ? ` — ${data.shippingComplement}` : ""}<br />
          ${data.shippingNeighborhood} — ${data.shippingCity}/${data.shippingState}<br />
          CEP ${cep}`
          }
        </p>

        <p style="margin-top: 16px;">
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://retalhosarte.com.br"}/conta/pedidos"
             style="display: inline-block; background: #7a4a2b; color: #fdf8f2; padding: 12px 24px; border-radius: 999px; text-decoration: none;">
            Acompanhar meu pedido
          </a>
        </p>

        <p style="color: #a08769; font-size: 12px; margin-top: 24px; border-top: 1px solid #e8d9c8; padding-top: 12px;">
          Pedido #${data.orderId.slice(-8)} — Retalhos Arte, amigurumi feito à mão.
        </p>
      </div>
    `,
  });
  if (error) {
    throw new Error(`Erro ao enviar e-mail de confirmação: ${error.message}`);
  }
}

// Quem recebe o aviso de "novo pedido pago" — dono(a) do negócio, não o cliente.
const OWNER_NOTIFICATION_EMAILS = ["retalhosartevana@gmail.com", "leticiaretalhosarte@gmail.com"];

export type OwnerOrderNotificationData = OrderConfirmationData & { customerPhone: string };

/** Avisa a dona da loja assim que um pedido é pago, pra ela já saber que
 * precisa começar a fazer a peça. Manda pros dois e-mails cadastrados. */
export async function sendNewOrderNotificationToOwners(
  data: OwnerOrderNotificationData
): Promise<void> {
  const resend = getClient();

  const itemsHtml = data.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 6px 0; color: #5c4630;">
            ${item.quantity}x ${item.title}${item.optionLabel ? ` (${item.optionLabel})` : ""}
          </td>
          <td style="padding: 6px 0; text-align: right; color: #5c4630;">
            ${formatPrice(item.price * item.quantity)}
          </td>
        </tr>`
    )
    .join("");

  const cep = data.shippingCep.replace(/(\d{5})(\d{3})/, "$1-$2");

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: OWNER_NOTIFICATION_EMAILS,
    subject: `🎉 Novo pedido pago — ${data.customerName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #5c4630;">
        <h2 style="color: #5c4630;">Novo pedido pago!</h2>
        <p>
          <strong>${data.customerName}</strong><br />
          ${data.customerEmail} · ${data.customerPhone}
        </p>

        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          ${itemsHtml}
          <tr>
            <td style="padding: 6px 0; border-top: 1px solid #e8d9c8; color: #7a6249;">Frete</td>
            <td style="padding: 6px 0; border-top: 1px solid #e8d9c8; text-align: right; color: #7a6249;">
              ${data.shippingCost > 0 ? formatPrice(data.shippingCost) : "Grátis"}
            </td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold;">Total</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold;">
              ${formatPrice(data.totalAmount)}
            </td>
          </tr>
        </table>

        <p style="margin-top: 16px; color: #7a6249; font-size: 14px;">
          ${
            data.isPickup
              ? "Retirada em mãos — combinar local e horário com a cliente."
              : `Entrega em: ${data.shippingStreet}, ${data.shippingNumber}
          ${data.shippingComplement ? ` — ${data.shippingComplement}` : ""}<br />
          ${data.shippingNeighborhood} — ${data.shippingCity}/${data.shippingState}<br />
          CEP ${cep}`
          }
        </p>

        <p style="margin-top: 16px;">
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || "https://retalhosarte.com.br"}/admin/pedidos"
             style="display: inline-block; background: #7a4a2b; color: #fdf8f2; padding: 12px 24px; border-radius: 999px; text-decoration: none;">
            Ver no admin
          </a>
        </p>

        <p style="color: #a08769; font-size: 12px; margin-top: 24px; border-top: 1px solid #e8d9c8; padding-top: 12px;">
          Pedido #${data.orderId.slice(-8)}
        </p>
      </div>
    `,
  });
  if (error) {
    throw new Error(`Erro ao enviar aviso de novo pedido: ${error.message}`);
  }
}

export type AbandonedCartData = {
  customerName: string;
  customerEmail: string;
  orderId: string;
  items: { title: string; optionLabel: string | null; slug: string | null }[];
  wasRejected: boolean;
};

/** Manda um lembrete pra quem chegou a ir pro pagamento mas não terminou a
 * compra (carrinho abandonado) ou teve o pagamento recusado. Disparado pelo
 * cron diário em /api/cron/abandoned-cart. */
export async function sendAbandonedCartEmail(data: AbandonedCartData): Promise<void> {
  const resend = getClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://retalhosarte.com.br";

  const itemsHtml = data.items
    .map((item) => {
      const label = `${item.title}${item.optionLabel ? ` (${item.optionLabel})` : ""}`;
      return item.slug
        ? `<li><a href="${siteUrl}/produtos/${item.slug}" style="color: #7a4a2b;">${label}</a></li>`
        : `<li>${label}</li>`;
    })
    .join("");

  const intro = data.wasRejected
    ? "Vi que seu pagamento não foi aprovado — pode ter sido algum detalhe do cartão. Quer tentar de novo?"
    : "Vi que você deu uma passadinha e deixou esses queridos no carrinho. Ainda dá tempo!";

  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: data.customerEmail,
    subject: "Esqueceu algo no carrinho? 🧶",
    html: `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; color: #5c4630;">
        <h2 style="color: #5c4630;">Oi, ${data.customerName.split(" ")[0]}!</h2>
        <p>${intro}</p>

        <ul style="margin-top: 16px; padding-left: 20px;">
          ${itemsHtml}
        </ul>

        <p style="margin-top: 16px; font-size: 14px; color: #7a6249;">
          Use o cupom <strong>INAUGURACAO10</strong> e ganhe desconto em compras acima de
          R$250 — e frete grátis acima de R$350.
        </p>

        <p style="margin-top: 16px;">
          <a href="${siteUrl}/produtos"
             style="display: inline-block; background: #7a4a2b; color: #fdf8f2; padding: 12px 24px; border-radius: 999px; text-decoration: none;">
            Voltar pra loja
          </a>
        </p>

        <p style="color: #a08769; font-size: 12px; margin-top: 24px; border-top: 1px solid #e8d9c8; padding-top: 12px;">
          Qualquer dúvida, é só responder esse e-mail — as peças são feitas à mão, com
          muito carinho, sob encomenda.
        </p>
      </div>
    `,
  });
  if (error) {
    throw new Error(`Erro ao enviar e-mail de carrinho abandonado: ${error.message}`);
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
