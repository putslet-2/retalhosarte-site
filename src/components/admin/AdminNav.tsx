"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/clientes", label: "Clientes" },
  { href: "/admin/cupons", label: "Cupons" },
  { href: "/admin/analytics", label: "Acessos" },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="mb-6 flex items-center justify-between border-b border-[#e8d9c8] pb-4">
      <nav className="flex gap-4 text-sm font-medium">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={
              pathname.startsWith(link.href)
                ? "text-[#7a4a2b] underline"
                : "text-[#a08769] hover:text-[#7a4a2b]"
            }
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <button onClick={handleLogout} className="text-sm text-[#a08769] hover:text-red-700">
        Sair
      </button>
    </div>
  );
}
