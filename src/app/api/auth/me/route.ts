import { route, ok, fail } from "@/lib/api";
import { getSessionUser } from "@/lib/auth";
import { userRepository } from "@/repositories/user.repository";

export const dynamic = "force-dynamic";

export async function GET() {
  return route(async () => {
    const session = await getSessionUser();
    if (!session) return fail("No autorizado", 401);
    const user = await userRepository.findById(session.userId);
    if (!user) return fail("No autorizado", 401);
    return ok(user);
  });
}
