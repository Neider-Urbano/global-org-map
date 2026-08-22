import { route, ok } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  return route(async () => {
    await clearSessionCookie();
    return ok({ message: "Sesión cerrada" });
  });
}
