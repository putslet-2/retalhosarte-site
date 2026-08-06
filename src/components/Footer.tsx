import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#e8d9c8] bg-[#fdf8f2]">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <p className="font-serif text-lg font-semibold text-[#7a4a2b]">Retalhos Arte</p>
          <p className="mt-1 max-w-xs text-sm text-[#a08769]">
            Cada peça é feita à mão, com carinho, sob encomenda — do fio ao acabamento.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-[#5c4630]">
          <span className="font-medium text-[#7a4a2b]">Navegue</span>
          <Link href="/produtos" className="hover:underline">
            Produtos
          </Link>
          <Link href="/carrinho" className="hover:underline">
            Carrinho
          </Link>
        </div>

        <div className="flex flex-col gap-2 text-sm text-[#5c4630]">
          <span className="font-medium text-[#7a4a2b]">Siga a gente</span>
          <a
            href="https://www.instagram.com/retalhos_arte_/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            @retalhos_arte_ no Instagram
          </a>
        </div>
      </div>

      <div className="border-t border-[#e8d9c8]">
        <div className="mx-auto max-w-5xl px-4 py-4 text-xs text-[#a08769] sm:px-6">
          © {new Date().getFullYear()} Retalhos Arte. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
