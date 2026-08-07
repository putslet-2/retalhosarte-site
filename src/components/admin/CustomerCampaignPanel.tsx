"use client";

import { useState } from "react";
import { formatPrice } from "@/data/product-types";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
};

export function CustomerCampaignPanel({ customers }: { customers: CustomerRow[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const allSelected = customers.length > 0 && selected.size === customers.length;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(customers.map((c) => c.id)));
  }

  async function handleSend() {
    setError(null);
    setResult(null);
    if (selected.size === 0) {
      setError("Selecione pelo menos um cliente.");
      return;
    }
    if (!subject.trim() || !message.trim()) {
      setError("Preencha o assunto e a mensagem.");
      return;
    }
    if (!confirm(`Enviar esse e-mail pra ${selected.size} cliente(s)?`)) return;

    setSending(true);
    try {
      const res = await fetch("/api/admin/campaigns/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerIds: Array.from(selected), subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível enviar.");
      setResult(`Enviado com sucesso pra ${data.sent} cliente(s).${data.failed ? ` ${data.failed} falharam.` : ""}`);
      setSubject("");
      setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-6 grid gap-6 sm:grid-cols-5">
      <div className="sm:col-span-3">
        <label className="flex items-center gap-2 text-sm text-[#7a6249]">
          <input type="checkbox" checked={allSelected} onChange={toggleAll} />
          Selecionar todos
        </label>

        <ul className="mt-2 flex flex-col gap-2">
          {customers.map((c) => (
            <li
              key={c.id}
              className="flex items-center gap-3 rounded-xl border border-[#e8d9c8] bg-white p-3"
            >
              <input
                type="checkbox"
                checked={selected.has(c.id)}
                onChange={() => toggle(c.id)}
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-[#5c4630]">{c.name}</p>
                <p className="text-xs text-[#a08769]">
                  {c.email} · {c.phone}
                </p>
              </div>
              <div className="text-right text-xs text-[#a08769]">
                <p>
                  {c.orderCount} pedido{c.orderCount === 1 ? "" : "s"}
                </p>
                <p>{formatPrice(c.totalSpent)}</p>
              </div>
            </li>
          ))}

          {customers.length === 0 && (
            <p className="text-sm text-[#a08769]">Nenhum cliente cadastrado ainda.</p>
          )}
        </ul>
      </div>

      <div className="sm:col-span-2">
        <div className="sticky top-4 rounded-xl border border-[#e8d9c8] bg-white p-4">
          <h2 className="font-medium text-[#5c4630]">Enviar e-mail de promoção</h2>
          <p className="mt-1 text-xs text-[#a08769]">
            {selected.size} cliente{selected.size === 1 ? "" : "s"} selecionado{selected.size === 1 ? "" : "s"}
          </p>

          <input
            placeholder="Assunto"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mt-3 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />
          <textarea
            placeholder="Mensagem (cada linha vira um parágrafo)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            className="mt-2 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
          />

          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
          {result && <p className="mt-2 text-sm text-[#7a4a2b]">{result}</p>}

          <button
            onClick={handleSend}
            disabled={sending}
            className="mt-3 w-full rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
          >
            {sending ? "Enviando..." : "Enviar"}
          </button>
        </div>
      </div>
    </div>
  );
}
