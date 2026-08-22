import { prisma } from "@/lib/db";
import type { CreateBranchInput, UpdateBranchInput } from "@/validators";

type SocialNetworksInput = {
  platform: string;
  url: string;
}[];

const nestedSocialNetworks = (items?: SocialNetworksInput) =>
  items && items.length > 0
    ? { create: items }
    : undefined;

const branchInclude = {
  socialNetworks: true,
  organization: { select: { userId: true } },
} as const;

export const branchRepository = {
  findByOrganization(organizationId: string) {
    return prisma.branch.findMany({
      where: { organizationId },
      orderBy: { createdAt: "asc" },
      include: branchInclude,
    });
  },

  findById(id: string) {
    return prisma.branch.findUnique({
      where: { id },
      include: branchInclude,
    });
  },

  create(data: CreateBranchInput & { organizationId: string }) {
    const { socialNetworks, organizationId, ...rest } = data;
    return prisma.branch.create({
      data: {
        ...rest,
        organizationId,
        socialNetworks: nestedSocialNetworks(socialNetworks),
      },
      include: branchInclude,
    });
  },

  update(id: string, data: UpdateBranchInput) {
    const { socialNetworks, ...rest } = data;
    return prisma.branch.update({
      where: { id },
      data: {
        ...rest,
        ...(socialNetworks !== undefined
          ? {
              socialNetworks: {
                deleteMany: {},
                create: socialNetworks ?? [],
              },
            }
          : {}),
      },
      include: branchInclude,
    });
  },

  delete(id: string) {
    return prisma.branch.delete({ where: { id } });
  },
};

export const notificationRepository = {
  createForUser(userId: string, type: string, message: string, organizationId?: string) {
    return prisma.notification.create({
      data: { userId, type, message, organizationId },
    });
  },
};

export const locationChangeRepository = {
  create(data: {
    entityType: string;
    entityId: string;
    field: string;
    oldValue?: string;
    newValue?: string;
    changedById: string;
  }) {
    return prisma.locationChange.create({ data });
  },
};
