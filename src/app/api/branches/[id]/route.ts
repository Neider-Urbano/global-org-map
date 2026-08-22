import {
  route,
  ok,
  fail,
  requireUser,
  requireOwner,
  ApiError,
} from "@/lib/api";
import { branchRepository, notificationRepository } from "@/repositories/branch.repository";
import { updateBranchSchema } from "@/validators";
import { toBranchItem } from "@/services/organization.service";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await requireUser();
    const { id } = await params;

    const existing = await branchRepository.findById(id);
    if (!existing) throw new ApiError("Sucursal no encontrada", 404);
    requireOwner(user, existing.organization?.userId, "esta sucursal");

    const body = await req.json();
    const parsed = updateBranchSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

    const branch = await branchRepository.update(id, parsed.data);

    await notificationRepository.createForUser(
      user.userId,
      "BRANCH_UPDATED",
      `Sucursal actualizada: ${branch.name}`,
      branch.organizationId,
    );

    return ok(toBranchItem(branch));
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await requireUser();
    const { id } = await params;

    const existing = await branchRepository.findById(id);
    if (!existing) throw new ApiError("Sucursal no encontrada", 404);
    requireOwner(user, existing.organization?.userId, "esta sucursal");

    await branchRepository.delete(id);

    await notificationRepository.createForUser(
      user.userId,
      "BRANCH_DELETED",
      `Sucursal eliminada: ${existing.name}`,
      existing.organizationId,
    );

    return ok({ id, deleted: true });
  });
}
