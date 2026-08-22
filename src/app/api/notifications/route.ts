import { route, ok, requireUser } from "@/lib/api";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return route(async () => {
    const user = await requireUser();
    const url = new URL(req.url);
    const limit = Number(url.searchParams.get("limit") ?? 20);

    const [items, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: user.userId },
        orderBy: { createdAt: "desc" },
        take: limit,
        select: {
          id: true,
          type: true,
          message: true,
          read: true,
          createdAt: true,
          organizationId: true,
        },
      }),
      prisma.notification.count({
        where: { userId: user.userId, read: false },
      }),
    ]);

    return ok({
      items: items.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })),
      unread,
    });
  });
}

export async function PATCH() {
  return route(async () => {
    const user = await requireUser();
    await prisma.notification.updateMany({
      where: { userId: user.userId, read: false },
      data: { read: true },
    });
    return ok({ updated: true });
  });
}
