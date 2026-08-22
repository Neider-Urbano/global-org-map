import { route, ok, fail, requireUser, optionalUser } from "@/lib/api";
import { organizationRepository } from "@/repositories/organization.repository";
import { notificationRepository, locationChangeRepository } from "@/repositories/branch.repository";
import { createOrganizationSchema, orgFiltersSchema } from "@/validators";
import { mapListResponse, toOrganizationDetail } from "@/services/organization.service";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return route(async () => {
    const user = await optionalUser();
    const url = new URL(req.url);
    const parsed = orgFiltersSchema.safeParse(
      Object.fromEntries(url.searchParams),
    );
    if (!parsed.success) return fail("Filtros inválidos", 400);

    const data = await organizationRepository.findMany(parsed.data);
    return ok(mapListResponse(data, user));
  });
}

export async function POST(req: Request) {
  return route(async () => {
    const user = await requireUser();

    const body = await req.json();
    const parsed = createOrganizationSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

    const org = await organizationRepository.create({
      ...parsed.data,
      userId: user.userId,
    });

    await notificationRepository.createForUser(
      user.userId,
      "ORG_CREATED",
      `Nueva organización registrada: ${org.name}`,
      org.id,
    );
    await locationChangeRepository.create({
      entityType: "ORGANIZATION",
      entityId: org.id,
      field: "created",
      newValue: org.name,
      changedById: user.userId,
    });

    const detail = await organizationRepository.findById(org.id);
    return ok(
      detail ? toOrganizationDetail(detail as never, { canManage: true }) : null,
      { status: 201 },
    );
  });
}
