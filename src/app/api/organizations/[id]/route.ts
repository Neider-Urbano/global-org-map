import {
  route,
  ok,
  fail,
  requireUser,
  optionalUser,
  requireOwner,
  ApiError,
} from "@/lib/api";
import { organizationRepository } from "@/repositories/organization.repository";
import { notificationRepository, locationChangeRepository } from "@/repositories/branch.repository";
import { updateOrganizationSchema } from "@/validators";
import { toOrganizationDetail } from "@/services/organization.service";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await optionalUser();
    const { id } = await params;
    const org = await organizationRepository.findById(id);
    if (!org) throw new ApiError("Organización no encontrada", 404);
    return ok(
      toOrganizationDetail(org as never, {
        isPublic: !user,
        canManage: !!user && org.userId === user.userId,
      }),
    );
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await requireUser();
    const { id } = await params;

    const existing = await organizationRepository.findById(id);
    if (!existing) throw new ApiError("Organización no encontrada", 404);
    requireOwner(user, existing.userId, "esta organización");

    const body = await req.json();
    const parsed = updateOrganizationSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

    const updated = await organizationRepository.update(id, parsed.data);

    if (parsed.data.latitude !== undefined || parsed.data.longitude !== undefined) {
      await locationChangeRepository.create({
        entityType: "ORGANIZATION",
        entityId: id,
        field: "coordenadas",
        oldValue: `${existing.latitude}, ${existing.longitude}`,
        newValue: `${updated.latitude}, ${updated.longitude}`,
        changedById: user.userId,
      });
    }

    await notificationRepository.createForUser(
      user.userId,
      "ORG_UPDATED",
      `Organización actualizada: ${updated.name}`,
      id,
    );

    const detail = await organizationRepository.findById(id);
    return ok(
      detail ? toOrganizationDetail(detail as never, { canManage: true }) : null,
    );
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await requireUser();
    const { id } = await params;

    const existing = await organizationRepository.findById(id);
    if (!existing) throw new ApiError("Organización no encontrada", 404);
    requireOwner(user, existing.userId, "esta organización");

    await organizationRepository.delete(id);

    await notificationRepository.createForUser(
      user.userId,
      "ORG_DELETED",
      `Organización eliminada: ${existing.name}`,
    );

    return ok({ id, deleted: true });
  });
}
