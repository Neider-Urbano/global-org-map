import { route, ok, requireUser } from "@/lib/api";
import { getDashboardStats } from "@/services/stats.service";

export const dynamic = "force-dynamic";

export async function GET() {
  return route(async () => {
    await requireUser();
    return ok(await getDashboardStats());
  });
}
