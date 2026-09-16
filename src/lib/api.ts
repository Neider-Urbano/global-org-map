import { NextResponse } from "next/server";
import { getSessionUser, type SessionPayload } from "@/lib/auth";
import { logError } from "@/lib/logger";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data }, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json(
    { success: false, error: message },
    { status },
  );
}

export async function requireUser(): Promise<SessionPayload> {
  const user = await getSessionUser();
  if (!user) throw new ApiError("No autorizado", 401);
  return user;
}

export async function optionalUser(): Promise<SessionPayload | null> {
  return getSessionUser();
}

export function requireRole(
  user: SessionPayload,
  roles: SessionPayload["role"][],
) {
  if (!roles.includes(user.role)) {
    throw new ApiError("No tienes permisos para realizar esta acción", 403);
  }
}

export function requireOwner(
  user: SessionPayload,
  ownerId: string | null | undefined,
  resourceLabel = "recurso",
) {
  if (!ownerId || ownerId !== user.userId) {
    throw new ApiError(
      `No tienes permisos para administrar ${resourceLabel}`,
      403,
    );
  }
}

export type RouteHandler = () => Promise<Response>;

export async function route(handler: RouteHandler): Promise<Response> {
  try {
    return await handler();
  } catch (err) {
    if (err instanceof ApiError) {
      return fail(err.message, err.status);
    }
    logError("Unhandled API error", err);
    return fail("Error interno del servidor", 500);
  }
}
