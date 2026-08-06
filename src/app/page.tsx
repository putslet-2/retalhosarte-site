import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { getCategories, getProducts } from "@/data/products";

export default async function HomePage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const featured = products.slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <section className="rounded-3xl bg-[#f3e6d8] px-6 py-14 text-center sm:py-20">
        <Image
          src="/brand/logo-icon.png"
          alt="Retalhos Arte"
          width={120}
          height={120}
          className="mx-auto h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
          priority
        />
        <h1 className="mt-6 font-serif text-3xl font-semibold text-[#5c4630] sm:text-4xl">
          Amigurumi feito à mão, com carinho
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-[#7a6249]">
          Bichinhos, bonecos, presépios e muito mais — cada peça é feita em crochê,
          sob encomenda, especialmente para você.
        </p>
        <Link
          href="/produtos"
          className="mt-8 inline-block rounded-full bg-[#7a4a2b] px-8 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22]"
        >
          Ver todos os produtos
        </Link>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-xl font-semibold text-[#5c4630]">Categorias</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((category) => (
            <Link
              key={category}
              href={`/produtos?categoria=${encodeURIComponent(category)}`}
              className="rounded-full border border-[#e8d9c8] bg-white px-4 py-2 text-sm text-[#5c4630] hover:border-[#7a4a2b] hover:text-[#7a4a2b]"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#5c4630]">Destaques</h2>
          <Link href="/produtos" className="text-sm text-[#7a4a2b] hover:underline">
            Ver todos →
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-6 rounded-3xl bg-white p-8 sm:grid-cols-[auto_1fr] sm:items-center sm:p-10">
        <Image
          src="/brand/logo-icon.png"
          alt=""
          width={96}
          height={96}
          className="mx-auto h-20 w-20 rounded-full object-cover sm:mx-0"
        />
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#5c4630]">
            Feito à mão, ponto por ponto
          </h2>
          <p className="mt-2 text-[#7a6249]">
            Cada amigurumi da Retalhos Arte é trabalhado em crochê do início ao fim — sem
            produção em série. Como as peças são feitas sob encomenda, o prazo de entrega
            pode variar conforme a fila de produção; entre em contato pelo WhatsApp ou
            Instagram para combinar os detalhes do seu pedido.
          </p>
        </div>
      </section>
    </div>
  );
}
