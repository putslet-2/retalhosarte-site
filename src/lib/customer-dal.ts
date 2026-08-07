import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { CUSTOMER_SESSION_COOKIE, getCustomerFromSessionToken } from "@/lib/customer-auth";

/** Lê a sessão do cliente a partir do cookie e confirma no banco (nunca confia
 * só na presença do cookie — isso é feito de forma otimista no proxy). */
export const getCurrentCustomer = cache(async () => {
  const token = (await cookies()).get(CUSTOMER_SESSION_COOKIE)?.value;
  return getCustomerFromSessionToken(token);
});
