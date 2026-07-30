import Link from "next/link";

export const metadata = { title: "Pagamento não concluído — Retalhos & Arte" };

export default function FalhaPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">
        Não foi possível concluir o pagamento
      </h1>
      <p className="mt-4 text-[#7a6249]">
        Seu pedido não foi finalizado. Os itens continuam no seu carrinho — você pode
        tentar novamente quando quiser.
      </p>
      <Link
        href="/carrinho"
        className="mt-8 inline-block rounded-full bg-[#7a4a2b] px-8 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22]"
      >
        Voltar para o carrinho
      </Link>
    </div>
  );
}
