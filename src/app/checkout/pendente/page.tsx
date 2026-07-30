import Link from "next/link";

export const metadata = { title: "Pagamento pendente — Retalhos & Arte" };

export default function PendentePage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">
        Pagamento em análise
      </h1>
      <p className="mt-4 text-[#7a6249]">
        Recebemos seu pedido e estamos aguardando a confirmação do pagamento (comum em Pix e
        boleto). Assim que for aprovado, entraremos em contato.
      </p>
      <Link
        href="/produtos"
        className="mt-8 inline-block rounded-full bg-[#7a4a2b] px-8 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22]"
      >
        Voltar para produtos
      </Link>
    </div>
  );
}
