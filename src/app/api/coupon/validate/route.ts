import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/coupons";

export async function POST(request: Request) {
  let body: { code?: string; subtotal?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Requisição inválida." }, { status: 400 });
  }

  const { code, subtotal } = body;
  if (!code || typeof subtotal !== "number" || subtotal <= 0) {
    return NextResponse.json(
      { valid: false, error: "Dados inválidos." },
      { status: 400 }
    );
  }

  const result = await validateCoupon(code, subtotal);
  return NextResponse.json(result, { status: result.valid ? 200 : 400 });
}
