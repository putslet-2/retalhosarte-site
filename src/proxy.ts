import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE, isValidAdminSessionToken } from "@/lib/admin-auth";
import { CUSTOMER_SESSION_COOKIE } from "@/lib/customer-auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const isPublic = pathname === "/admin/login" || pathname === "/api/admin/login";
    if (isPublic) return NextResponse.next();

    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (!isValidAdminSessionToken(token)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/conta/pedidos")) {
    // Checagem otimista (só confere se o cookie existe) — a validação de
    // verdade contra o banco acontece na página via getCurrentCustomer().
    const hasSession = Boolean(request.cookies.get(CUSTOMER_SESSION_COOKIE)?.value);
    if (!hasSession) {
      return NextResponse.redirect(new URL("/conta/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/conta/pedidos/:path*", "/conta/pedidos"],
};
