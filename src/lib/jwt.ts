import jwt from "jsonwebtoken";
import type { Role } from "@/generated/prisma/client";

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NODE_ENV === "production") {
  throw new Error(
    "JWT_SECRET es obligatorio en producción. Definilo en las variables de entorno antes de arrancar la app.",
  );
}
const RESOLVED_JWT_SECRET = JWT_SECRET ?? "dev-secret-change-me";

export const SESSION_COOKIE_NAME = "gol_session";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

export function signToken(payload: SessionPayload): string {
  return jwt.sign(payload, RESOLVED_JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, RESOLVED_JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}
