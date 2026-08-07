"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";

export function Header() {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-10 border-b border-[#e8d9c8] bg-[#fdf8f2]/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/brand/logo-icon.png"
            alt="Retalhos Arte"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-full object-cover"
            priority
          />
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-xl font-semibold text-[#7a4a2b]">
              Retalhos Arte
            </span>
            <span className="text-xs text-[#a08769]">Amigurumi feito à mão</span>
          </span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-[#5c4630]">
          <Link href="/" className="hover:text-[#7a4a2b]">
            Início
          </Link>
          <Link href="/produtos" className="hover:text-[#7a4a2b]">
            Produtos
          </Link>
          <Link href="/conta/pedidos" className="hidden hover:text-[#7a4a2b] sm:inline">
            Minha conta
          </Link>
          <Link
            href="/carrinho"
            className="relative flex items-center gap-1 rounded-full bg-[#7a4a2b] px-4 py-2 text-[#fdf8f2] hover:bg-[#653c22]"
          >
            Carrinho
            {totalItems > 0 && (
              <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#fdf8f2] px-1 text-xs font-bold text-[#7a4a2b]">
                {totalItems}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
