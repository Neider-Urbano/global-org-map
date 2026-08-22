import { route, ok, fail, requireUser, optionalUser, requireOwner, ApiError } from "@/lib/api";
import { organizationRepository } from "@/repositories/organization.repository";
import { branchRepository, notificationRepository } from "@/repositories/branch.repository";
import { createBranchSchema } from "@/validators";
import { toBranchItem } from "@/services/organization.service";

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
    const branches = await branchRepository.findByOrganization(id);
    return ok(branches.map((b) => toBranchItem(b, { isPublic: !user })));
  });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return route(async () => {
    const user = await requireUser();
    const { id } = await params;

    const org = await organizationRepository.findById(id);
    if (!org) throw new ApiError("Organización no encontrada", 404);
    requireOwner(user, org.userId, "esta organización");

    const body = await req.json();
    const parsed = createBranchSchema.safeParse(body);
    if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

    const branch = await branchRepository.create({
      ...parsed.data,
      organizationId: id,
    });

    await notificationRepository.createForUser(
      user.userId,
      "BRANCH_CREATED",
      `Sucursal registrada: ${branch.name} (${org.name})`,
      id,
    );

    return ok(toBranchItem(branch), { status: 201 });
  });
}
