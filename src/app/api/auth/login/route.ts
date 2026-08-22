import { route, ok, fail, ApiError } from "@/lib/api";
import { userRepository } from "@/repositories/user.repository";
import { setSessionCookie, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/validators/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  return route(async () => {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0].message, 400);
    }

    const user = await userRepository.findByEmail(parsed.data.email);
    if (!user || !(await verifyPassword(parsed.data.password, user.password))) {
      throw new ApiError("Credenciales inválidas", 401);
    }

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
