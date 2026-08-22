import { route, ok } from "@/lib/api";
import { globalSearch } from "@/services/search.service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return route(async () => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const limit = Number(url.searchParams.get("limit") ?? 6);
    return ok(await globalSearch(q, limit));
  });
}
