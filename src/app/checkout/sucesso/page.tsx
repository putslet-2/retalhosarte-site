import Link from "next/link";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";

export const metadata = { title: "Pedido confirmado — Retalhos & Arte" };

export default function SucessoPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <ClearCartOnMount />
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">
        Pagamento aprovado! 🎉
      </h1>
      <p className="mt-4 text-[#7a6249]">
        Obrigado pela compra! Assim que possível vamos entrar em contato para combinar os
        detalhes da produção e entrega da sua peça feita à mão.
      </p>
      <Link
        href="/produtos"
        className="mt-8 inline-block rounded-full bg-[#7a4a2b] px-8 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22]"
      >
        Continuar comprando
      </Link>
    </div>
  );
}
