import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifyToken } from "@/lib/jwt";

// Rutas que requieren sesión: el dashboard depende de /api/stats (requireUser)
// y el generador de embeds es una acción de administración. La verificación
// real (firma + expiración) sigue viviendo acá; la vigencia contra la base de
// datos (¿existe el usuario?) la sigue haciendo cada API route con requireUser().
const PROTECTED_PATHS = ["/dashboard", "/embed"];
const AUTH_PATHS = ["/login", "/register"];

function matchesProtected(pathname: string): boolean {
  return PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = !!token && !!verifyToken(token);

  if (matchesProtected(pathname) && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (AUTH_PATHS.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL("/map", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/embed", "/login", "/register"],
};
