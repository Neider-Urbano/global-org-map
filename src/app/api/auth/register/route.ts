import { route, ok, fail, ApiError } from "@/lib/api";
import { userRepository } from "@/repositories/user.repository";
import { setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/validators/auth";
import { rateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return route(async () => {
    const rl = rateLimit(`register:${getClientIp(req)}`, 5, 60 * 60_000);
    if (!rl.allowed) return fail("Demasiados intentos, probá más tarde", 429);

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0].message, 400);
    }

    const existing = await userRepository.findByEmail(parsed.data.email);
    if (existing) {
      throw new ApiError("Ya existe una cuenta con este correo", 409);
    }

    const user = await userRepository.create(parsed.data);
    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return ok({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  });
}
