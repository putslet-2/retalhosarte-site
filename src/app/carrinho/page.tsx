import { CartView } from "@/components/CartView";

export const metadata = {
  title: "Carrinho — Retalhos & Arte",
};

export default function CarrinhoPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-serif text-2xl font-semibold text-[#5c4630]">Seu carrinho</h1>
      <CartView />
    </div>
  );
}
