"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/conta/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="rounded-full border border-[#e8d9c8] px-4 py-1.5 text-sm text-[#7a4a2b] hover:bg-[#f3e6d8]"
    >
      Sair
    </button>
  );
}
