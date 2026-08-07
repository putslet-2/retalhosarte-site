import "server-only";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/db";

export const CUSTOMER_SESSION_COOKIE = "retalhosarte_conta";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 dias
const RESET_TTL_MS = 1000 * 60 * 60; // 1 hora

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function generateToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createCustomerSession(customerId: string): Promise<string> {
  const token = generateToken();
  await prisma.customerSession.create({
    data: {
      customerId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
  return token;
}

export async function getCustomerFromSessionToken(
  token: string | undefined
): Promise<{ id: string; name: string; email: string } | null> {
  if (!token) return null;
  const session = await prisma.customerSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { customer: true },
  });
  if (!session || session.expiresAt < new Date()) return null;
  return { id: session.customer.id, name: session.customer.name, email: session.customer.email };
}

export async function deleteCustomerSession(token: string): Promise<void> {
  await prisma.customerSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export async function createPasswordResetToken(customerId: string): Promise<string> {
  const token = generateToken();
  await prisma.passwordResetToken.create({
    data: {
      customerId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + RESET_TTL_MS),
    },
  });
  return token;
}

export async function consumePasswordResetToken(token: string): Promise<{ customerId: string } | null> {
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt < new Date()) return null;
  await prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
  return { customerId: record.customerId };
}
