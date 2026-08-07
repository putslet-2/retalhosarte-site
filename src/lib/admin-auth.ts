import { createHash } from "crypto";

export const ADMIN_SESSION_COOKIE = "retalhosarte_admin";

function expectedToken(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHash("sha256").update(`retalhosarte-admin-salt:${password}`).digest("hex");
}

export function computeAdminSessionToken(password: string): string {
  return createHash("sha256").update(`retalhosarte-admin-salt:${password}`).digest("hex");
}

export function isValidAdminPassword(password: string): boolean {
  const expected = expectedToken();
  return expected !== null && computeAdminSessionToken(password) === expected;
}

export function isValidAdminSessionToken(token: string | undefined): boolean {
  const expected = expectedToken();
  return expected !== null && token === expected;
}
