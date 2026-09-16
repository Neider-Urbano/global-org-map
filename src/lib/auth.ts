import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { SESSION_COOKIE_NAME, signToken, verifyToken } from "@/lib/jwt";
import type { SessionPayload } from "@/lib/jwt";
import type { Role } from "@/generated/prisma/client";

export type { SessionPayload } from "@/lib/jwt";
export { signToken, verifyToken } from "@/lib/jwt";

const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function toPayload(user: {
  id: string;
  email: string;
  name: string;
  role: Role;
}): SessionPayload {
  return { userId: user.id, email: user.email, name: user.name, role: user.role };
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true, role: true },
  });
  if (!user) return null;
  return toPayload(user);
}

export async function setSessionCookie(user: {
  id: string;
  email: string;
  name: string;
  role: Role;
}) {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, signToken(toPayload(user)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}
