import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CUSTOMER_SESSION_COOKIE, deleteCustomerSession } from "@/lib/customer-auth";

export async function POST() {
  const token = (await cookies()).get(CUSTOMER_SESSION_COOKIE)?.value;
  if (token) {
    await deleteCustomerSession(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(CUSTOMER_SESSION_COOKIE);
  return response;
}
