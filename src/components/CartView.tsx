"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/data/product-types";

// Peças são feitas sob encomenda — soma esse tempo de produção ao prazo de
// transporte dos Correios pra não prometer um prazo total menor do que o real.
// Comprando 2 ou mais peças, soma mais dias pra dar tempo de fazer tudo.
const PRODUCTION_DAYS = 5;
const EXTRA_DAYS_FOR_MULTIPLE_ITEMS = 3;

// Promoção de inauguração
const FREE_SHIPPING_THRESHOLD = 350;

type AppliedCoupon = { code: string; discountAmount: number };
type ShippingQuote = { service: string; serviceId: number; price: number; deliveryDays: number | null };
type Address = {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
};

const emptyAddress: Address = {
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
};

export function CartView() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();
  const productionDays = PRODUCTION_DAYS + (totalItems >= 2 ? EXTRA_DAYS_FOR_MULTIPLE_ITEMS : 0);
  const [buyer, setBuyer] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState<"entrega" | "retirada">("entrega");
  const [address, setAddress] = useState<Address>(emptyAddress);
  const [cepLoading, setCepLoading] = useState(false);
  const [shippingQuotes, setShippingQuotes] = useState<ShippingQuote[] | null>(null);
  const [selectedShipping, setSelectedShipping] = useState<ShippingQuote | null>(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState<string | null>(null);

  const isPickup = deliveryMethod === "retirada";
  const discount = appliedCoupon?.discountAmount ?? 0;
  const productTotal = Math.max(totalPrice - discount, 0);
  const freeShipping = productTotal >= FREE_SHIPPING_THRESHOLD;
  const shippingCost = isPickup ? 0 : freeShipping ? 0 : (selectedShipping?.price ?? 0);
  const finalTotal = productTotal + shippingCost;

  async function handleCepBlur() {
    const cleanCep = address.cep.replace(/\D/g, "");
    setShippingQuotes(null);
    setSelectedShipping(null);
    setShippingError(null);
    if (cleanCep.length !== 8) return;

    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      const data = await res.json();
      if (!data.erro) {
        setAddress((prev) => ({
          ...prev,
          street: data.logradouro || prev.street,
          neighborhood: data.bairro || prev.neighborhood,
          city: data.localidade || prev.city,
          state: data.uf || prev.state,
        }));
      }
    } catch {
      // ViaCEP fora do ar não impede o preenchimento manual do endereço
    } finally {
      setCepLoading(false);
    }

    await handleCalculateShipping(cleanCep);
  }

  async function handleCalculateShipping(cleanCep: string) {
    setShippingLoading(true);
    setShippingError(null);
    try {
      const res = await fetch("/api/shipping/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cep: cleanCep,
          items: items.map((i) => ({ key: i.key, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setShippingError(data.error || "Não foi possível calcular o frete.");
        return;
      }
      setShippingQuotes(data.quotes);
      setSelectedShipping(data.quotes[0] ?? null);
    } catch {
      setShippingError("Não foi possível calcular o frete agora.");
    } finally {
      setShippingLoading(false);
    }
  }

  async function handleApplyCoupon() {
    setCouponError(null);
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupon/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: totalPrice }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Cupom inválido.");
        return;
      }
      setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
    } catch {
      setCouponError("Não foi possível validar o cupom agora.");
    } finally {
      setCouponLoading(false);
    }
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  async function handleCheckout() {
    setError(null);
    if (!buyer.name || !buyer.email || !buyer.phone || !buyer.password) {
      setError("Preencha nome, e-mail, telefone e senha para continuar.");
      return;
    }
    if (buyer.password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (!isPickup) {
      if (!address.cep || !address.street || !address.number || !address.city || !address.state) {
        setError("Preencha o endereço de entrega completo.");
        return;
      }
      if (!selectedShipping) {
        setError("Calcule e escolha uma opção de frete para continuar.");
        return;
      }
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ key: i.key, quantity: i.quantity })),
          buyer,
          couponCode: appliedCoupon?.code,
          shipping: isPickup
            ? { ...emptyAddress, service: "RETIRADA", serviceId: 0 }
            : {
                ...address,
                service: selectedShipping!.service,
                serviceId: selectedShipping!.serviceId,
              },
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Não foi possível iniciar o pagamento.");
      }
      const data = await res.json();
      window.location.href = data.initPoint;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 text-center text-[#7a6249]">
        <p>Seu carrinho está vazio.</p>
        <Link href="/produtos" className="mt-4 inline-block text-[#7a4a2b] hover:underline">
          Ver produtos →
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="grid gap-8 sm:grid-cols-3">
      <div className="sm:col-span-2">
        <ul className="flex flex-col gap-4">
          {items.map((item) => (
            <li
              key={item.key}
              className="flex gap-4 rounded-xl border border-[#e8d9c8] bg-white p-3"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f3e6d8]">
                <Image src={item.image} alt={item.title} fill className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col">
                <span className="font-medium text-[#5c4630]">{item.title}</span>
                {item.optionLabel && (
                  <span className="text-xs text-[#a08769]">{item.optionLabel}</span>
                )}
                <span className="mt-1 text-sm text-[#7a4a2b]">{formatPrice(item.price)}</span>
                <div className="mt-auto flex items-center gap-3 pt-2">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.key, Number(e.target.value) || 1)}
                    className="w-16 rounded border border-[#e8d9c8] px-2 py-1 text-sm"
                  />
                  <button
                    onClick={() => removeItem(item.key)}
                    className="text-sm text-[#a08769] hover:text-red-700"
                  >
                    Remover
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-[#e8d9c8] bg-white p-4 h-fit">
        <div>
          <label className="text-sm font-medium text-[#5c4630]">Cupom de desconto</label>
          {appliedCoupon ? (
            <div className="mt-1 flex items-center justify-between rounded-lg bg-[#f3e6d8] px-3 py-2 text-sm">
              <span className="font-medium text-[#5c4630]">{appliedCoupon.code} aplicado</span>
              <button
                onClick={handleRemoveCoupon}
                className="text-[#a08769] hover:text-red-700"
              >
                Remover
              </button>
            </div>
          ) : (
            <div className="mt-1 flex gap-2">
              <input
                placeholder="Código do cupom"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                className="min-w-0 flex-1 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
              <button
                onClick={handleApplyCoupon}
                disabled={couponLoading}
                className="shrink-0 rounded-lg border border-[#7a4a2b] px-3 py-2 text-sm font-medium text-[#7a4a2b] hover:bg-[#f3e6d8] disabled:opacity-60"
              >
                {couponLoading ? "..." : "Aplicar"}
              </button>
            </div>
          )}
          {couponError && <p className="mt-1 text-xs text-red-700">{couponError}</p>}
        </div>

        <div className="mt-4 border-t border-[#e8d9c8] pt-4">
          <label className="text-sm font-medium text-[#5c4630]">Como você quer receber?</label>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              onClick={() => setDeliveryMethod("entrega")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                deliveryMethod === "entrega"
                  ? "border-[#7a4a2b] bg-[#f3e6d8] text-[#7a4a2b]"
                  : "border-[#e8d9c8] text-[#7a6249]"
              }`}
            >
              Entrega (Correios)
            </button>
            <button
              type="button"
              onClick={() => setDeliveryMethod("retirada")}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                deliveryMethod === "retirada"
                  ? "border-[#7a4a2b] bg-[#f3e6d8] text-[#7a4a2b]"
                  : "border-[#e8d9c8] text-[#7a6249]"
              }`}
            >
              Retirar em mãos
            </button>
          </div>

          {isPickup ? (
            <p className="mt-2 text-xs text-[#a08769]">
              Sem custo de frete. Depois da compra, combine o local e horário da retirada
              direto com a vendedora pelo WhatsApp.
            </p>
          ) : (
          <>
          <div className="mt-3 flex flex-col gap-2">
            <div className="flex gap-2">
              <input
                placeholder="CEP"
                value={address.cep}
                onChange={(e) => setAddress({ ...address, cep: e.target.value })}
                onBlur={handleCepBlur}
                className="w-32 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
              {cepLoading && <span className="self-center text-xs text-[#a08769]">buscando...</span>}
            </div>
            <input
              placeholder="Rua"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
              className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                placeholder="Número"
                value={address.number}
                onChange={(e) => setAddress({ ...address, number: e.target.value })}
                className="w-24 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
              <input
                placeholder="Complemento"
                value={address.complement}
                onChange={(e) => setAddress({ ...address, complement: e.target.value })}
                className="min-w-0 flex-1 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
            <input
              placeholder="Bairro"
              value={address.neighborhood}
              onChange={(e) => setAddress({ ...address, neighborhood: e.target.value })}
              className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                placeholder="Cidade"
                value={address.city}
                onChange={(e) => setAddress({ ...address, city: e.target.value })}
                className="min-w-0 flex-1 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
              <input
                placeholder="UF"
                maxLength={2}
                value={address.state}
                onChange={(e) => setAddress({ ...address, state: e.target.value.toUpperCase() })}
                className="w-16 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {shippingLoading && (
            <p className="mt-2 text-xs text-[#a08769]">Calculando frete...</p>
          )}
          {shippingError && <p className="mt-2 text-xs text-red-700">{shippingError}</p>}
          {shippingQuotes && shippingQuotes.length > 0 && (
            <div className="mt-2 flex flex-col gap-1">
              {shippingQuotes.map((q) => (
                <label
                  key={q.serviceId}
                  className="flex items-center justify-between rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm has-[:checked]:border-[#7a4a2b] has-[:checked]:bg-[#f3e6d8]"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shipping"
                      checked={selectedShipping?.serviceId === q.serviceId}
                      onChange={() => setSelectedShipping(q)}
                    />
                    {q.service}
                    {q.deliveryDays && (
                      <span className="text-xs text-[#a08769]">
                        prazo total ~{q.deliveryDays + productionDays} dias
                      </span>
                    )}
                  </span>
                  <span className="font-medium text-[#5c4630]">
                    {freeShipping ? "Grátis" : formatPrice(q.price)}
                  </span>
                </label>
              ))}
              <p className="mt-1 text-xs text-[#a08769]">
                Prazo inclui ~{productionDays} dias de produção (peças são feitas sob
                encomenda{totalItems >= 2 ? ", com mais tempo por ser mais de uma peça" : ""}) +
                o tempo de transporte dos Correios.
              </p>
              {freeShipping ? (
                <p className="mt-1 text-sm font-medium text-[#7a4a2b]">
                  🎉 Você ganhou frete grátis nessa compra!
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#a08769]">
                  Faltam {formatPrice(FREE_SHIPPING_THRESHOLD - productTotal)} em produtos
                  pro frete sair grátis.
                </p>
              )}
            </div>
          )}
          </>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-1 border-t border-[#e8d9c8] pt-4">
          <div className="flex justify-between text-sm text-[#7a6249]">
            <span>Subtotal</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          {appliedCoupon && (
            <div className="flex justify-between text-sm text-[#7a4a2b]">
              <span>Desconto ({appliedCoupon.code})</span>
              <span>-{formatPrice(discount)}</span>
            </div>
          )}
          {isPickup ? (
            <div className="flex justify-between text-sm text-[#7a6249]">
              <span>Retirada em mãos</span>
              <span className="font-medium text-[#7a4a2b]">Grátis</span>
            </div>
          ) : (
            selectedShipping && (
              <div className="flex justify-between text-sm text-[#7a6249]">
                <span>Frete ({selectedShipping.service})</span>
                <span className={freeShipping ? "font-medium text-[#7a4a2b]" : ""}>
                  {freeShipping ? "Grátis" : formatPrice(shippingCost)}
                </span>
              </div>
            )
          )}
          <div className="flex justify-between text-lg font-semibold text-[#5c4630]">
            <span>Total</span>
            <span>{formatPrice(finalTotal)}</span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          <input
            placeholder="Nome completo"
            value={buyer.name}
            onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <input
            placeholder="E-mail"
            type="email"
            value={buyer.email}
            onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <input
            placeholder="Telefone / WhatsApp"
            value={buyer.phone}
            onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
            className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <div>
            <input
              placeholder="Crie uma senha"
              type="password"
              value={buyer.password}
              onChange={(e) => setBuyer({ ...buyer, password: e.target.value })}
              className="w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-[#a08769]">
              Com essa senha você acompanha seus pedidos depois em{" "}
              <Link href="/conta/login" className="underline">
                Minha conta
              </Link>
              . Se já comprou antes, use a mesma senha de novo.
            </p>
          </div>
        </div>

        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="mt-4 w-full rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
        >
          {loading ? "Redirecionando..." : "Finalizar compra"}
        </button>
        <p className="mt-2 text-center text-xs text-[#a08769]">
          Pagamento processado com segurança pelo Mercado Pago.
        </p>
      </div>
      </div>
    </div>
  );
}
