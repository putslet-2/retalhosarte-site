import "server-only";

const SANDBOX_BASE_URL = "https://sandbox.melhorenvio.com.br/api/v2";
const PRODUCTION_BASE_URL = "https://melhorenvio.com.br/api/v2";

function getBaseUrl(): string {
  return process.env.MELHOR_ENVIO_SANDBOX === "true" ? SANDBOX_BASE_URL : PRODUCTION_BASE_URL;
}

function getHeaders(): HeadersInit {
  const token = process.env.MELHOR_ENVIO_TOKEN;
  if (!token) {
    throw new Error(
      "MELHOR_ENVIO_TOKEN não configurado. Defina-o em .env.local com o token gerado em melhorenvio.com.br."
    );
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
    // A Melhor Envio exige um User-Agent identificando a aplicação/e-mail de contato.
    "User-Agent": process.env.MELHOR_ENVIO_USER_AGENT || "Retalhos Arte (contato@retalhosarte.com.br)",
  };
}

export type ShippingPackage = {
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  quantity: number;
  insuranceValue: number;
};

export type ShippingQuote = {
  service: string; // "PAC" | "SEDEX" | ...
  serviceId: number;
  price: number;
  deliveryDays: number | null;
};

/** Calcula as opções de frete (Correios) pro CEP de destino, a partir do CEP
 * de origem cadastrado em MELHOR_ENVIO_ORIGIN_CEP. */
export async function calculateShipping(
  destinationCep: string,
  packages: ShippingPackage[]
): Promise<ShippingQuote[]> {
  const originCep = process.env.MELHOR_ENVIO_ORIGIN_CEP;
  if (!originCep) {
    throw new Error("MELHOR_ENVIO_ORIGIN_CEP não configurado em .env.local.");
  }

  const totalWeightKg =
    packages.reduce((sum, p) => sum + (p.weightGrams * p.quantity) / 1000, 0) || 0.3;
  const maxLength = Math.max(...packages.map((p) => p.lengthCm), 16);
  const maxWidth = Math.max(...packages.map((p) => p.widthCm), 11);
  const maxHeight = Math.max(...packages.map((p) => p.heightCm), 2);
  const totalInsurance = packages.reduce((sum, p) => sum + p.insuranceValue * p.quantity, 0);

  const res = await fetch(`${getBaseUrl()}/me/shipment/calculate`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      from: { postal_code: originCep.replace(/\D/g, "") },
      to: { postal_code: destinationCep.replace(/\D/g, "") },
      package: {
        weight: totalWeightKg.toFixed(2),
        width: maxWidth,
        height: maxHeight,
        length: maxLength,
      },
      options: {
        insurance_value: totalInsurance,
        receipt: false,
        own_hand: false,
      },
      // Sem filtro de "services" aqui: deixa a Melhor Envio devolver tudo que
      // estiver habilitado na conta pra essa rota (inclusive SEDEX 10/12,
      // quando disponíveis), e filtramos só os Correios abaixo.
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Erro ao calcular frete (${res.status}): ${text}`);
  }

  const data: unknown = await res.json();
  if (!Array.isArray(data)) {
    throw new Error("Resposta inesperada da Melhor Envio ao calcular frete.");
  }

  const quotes = data
    .filter(
      (raw): raw is Record<string, unknown> =>
        typeof raw === "object" &&
        raw !== null &&
        !("error" in raw && raw.error) &&
        typeof raw.company === "object" &&
        raw.company !== null &&
        (raw.company as { name?: string }).name === "Correios"
    )
    .map((raw) => ({
      service: String(raw.name),
      serviceId: Number(raw.id),
      price: Number(raw.price),
      deliveryDays:
        typeof raw.delivery_time === "number" ? raw.delivery_time : null,
    }))
    .filter((q) => Number.isFinite(q.price) && q.price > 0);

  // Mais rápido primeiro (SEDEX 10 na frente do SEDEX comum, que fica na
  // frente do PAC), com preço como critério de desempate.
  quotes.sort((a, b) => {
    const aDays = a.deliveryDays ?? Infinity;
    const bDays = b.deliveryDays ?? Infinity;
    return aDays !== bDays ? aDays - bDays : a.price - b.price;
  });

  return quotes;
}

export type PurchaseLabelInput = {
  serviceId: number;
  packages: ShippingPackage[];
  to: {
    name: string;
    phone: string;
    email: string;
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  orderId: string;
};

export type PurchaseLabelResult = {
  melhorEnvioOrderId: string;
  trackingCode: string | null;
  labelUrl: string | null;
};

/** Adiciona o envio ao carrinho da Melhor Envio, paga com o saldo da conta e
 * gera a etiqueta. Isso gasta saldo real da carteira Melhor Envio da loja —
 * só deve ser chamado quando a pessoa confirmar a compra na área interna. */
export async function purchaseShippingLabel(
  input: PurchaseLabelInput
): Promise<PurchaseLabelResult> {
  const originCep = process.env.MELHOR_ENVIO_ORIGIN_CEP;
  const originName = process.env.MELHOR_ENVIO_ORIGIN_NAME;
  if (!originCep || !originName) {
    throw new Error(
      "MELHOR_ENVIO_ORIGIN_CEP / MELHOR_ENVIO_ORIGIN_NAME não configurados em .env.local."
    );
  }

  const totalWeightKg =
    input.packages.reduce((sum, p) => sum + (p.weightGrams * p.quantity) / 1000, 0) || 0.3;
  const maxLength = Math.max(...input.packages.map((p) => p.lengthCm), 16);
  const maxWidth = Math.max(...input.packages.map((p) => p.widthCm), 11);
  const maxHeight = Math.max(...input.packages.map((p) => p.heightCm), 2);
  const totalInsurance = input.packages.reduce(
    (sum, p) => sum + p.insuranceValue * p.quantity,
    0
  );

  const cartRes = await fetch(`${getBaseUrl()}/me/cart`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      service: input.serviceId,
      from: { postal_code: originCep.replace(/\D/g, ""), name: originName },
      to: {
        name: input.to.name,
        phone: input.to.phone,
        email: input.to.email,
        postal_code: input.to.cep.replace(/\D/g, ""),
        address: input.to.street,
        number: input.to.number,
        complement: input.to.complement || undefined,
        district: input.to.neighborhood,
        city: input.to.city,
        state_abbr: input.to.state,
      },
      package: {
        weight: totalWeightKg.toFixed(2),
        width: maxWidth,
        height: maxHeight,
        length: maxLength,
      },
      options: {
        insurance_value: totalInsurance,
        receipt: false,
        own_hand: false,
        non_commercial: true,
        platform: "Retalhos Arte",
        tags: [{ tag: "orderId", url: null }],
      },
    }),
  });

  if (!cartRes.ok) {
    const text = await cartRes.text().catch(() => "");
    throw new Error(`Erro ao adicionar envio ao carrinho Melhor Envio (${cartRes.status}): ${text}`);
  }
  const cart: { id: string } = await cartRes.json();

  const checkoutRes = await fetch(`${getBaseUrl()}/me/shipment/checkout`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ orders: [cart.id] }),
  });
  if (!checkoutRes.ok) {
    const text = await checkoutRes.text().catch(() => "");
    throw new Error(`Erro ao pagar envio com saldo Melhor Envio (${checkoutRes.status}): ${text}`);
  }

  const generateRes = await fetch(`${getBaseUrl()}/me/shipment/generate`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ orders: [cart.id] }),
  });
  if (!generateRes.ok) {
    const text = await generateRes.text().catch(() => "");
    throw new Error(`Erro ao gerar etiqueta Melhor Envio (${generateRes.status}): ${text}`);
  }

  const printRes = await fetch(`${getBaseUrl()}/me/shipment/print`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ mode: "public", orders: [cart.id] }),
  });
  let labelUrl: string | null = null;
  if (printRes.ok) {
    const printData: { url?: string } = await printRes.json();
    labelUrl = printData.url ?? null;
  }

  const trackingRes = await fetch(`${getBaseUrl()}/me/shipment/tracking`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ orders: [cart.id] }),
  });
  let trackingCode: string | null = null;
  if (trackingRes.ok) {
    const trackingData: Record<string, { tracking?: string }> = await trackingRes.json();
    trackingCode = trackingData[cart.id]?.tracking ?? null;
  }

  return { melhorEnvioOrderId: cart.id, trackingCode, labelUrl };
}
