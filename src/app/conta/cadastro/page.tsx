"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CadastroPage() {
  const router = useRouter();
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (values.password.length < 6) {
      setError("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/conta/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Não foi possível criar a conta.");
      }
      router.push("/conta/pedidos");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-20 max-w-sm px-4">
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Criar conta</h1>
      <p className="mt-1 text-sm text-[#7a6249]">
        Não precisa comprar nada agora — criar a conta já deixa tudo pronto pra
        próxima compra e pra acompanhar pedidos depois.
      </p>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <input
          placeholder="Nome completo"
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
          className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="E-mail"
          value={values.email}
          onChange={(e) => setValues({ ...values, email: e.target.value })}
          className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
        <input
          placeholder="Telefone / WhatsApp"
          value={values.phone}
          onChange={(e) => setValues({ ...values, phone: e.target.value })}
          className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
        <input
          type="password"
          placeholder="Crie uma senha (mínimo 6 caracteres)"
          value={values.password}
          onChange={(e) => setValues({ ...values, password: e.target.value })}
          className="rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
        >
          {loading ? "Criando..." : "Criar conta"}
        </button>
      </form>
      <p className="mt-3 text-sm text-[#a08769]">
        Já tem conta?{" "}
        <Link href="/conta/login" className="text-[#7a4a2b] hover:underline">
          Entrar
        </Link>
      </p>
    </div>
  );
}
