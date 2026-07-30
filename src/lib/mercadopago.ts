import { MercadoPagoConfig } from "mercadopago";

let client: MercadoPagoConfig | null = null;

export function getMercadoPagoClient(): MercadoPagoConfig {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error(
      "MP_ACCESS_TOKEN não configurado. Defina-o em .env.local com o Access Token do Mercado Pago."
    );
  }
  if (!client) {
    client = new MercadoPagoConfig({ accessToken, options: { timeout: 5000 } });
  }
  return client;
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
}
