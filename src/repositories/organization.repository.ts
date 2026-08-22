import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import type { OrgFilters } from "@/types";
import type { CreateOrganizationInput, UpdateOrganizationInput } from "@/validators";

const orString = (fields: string[], q?: string) => {
  if (!q) return undefined;
  return {
    OR: fields.map((f) => ({ [f]: { contains: q, mode: "insensitive" as const } })),
  };
};

type SocialNetworksInput = {
  platform: string;
  url: string;
}[];

const nestedSocialNetworks = (items?: SocialNetworksInput) =>
  items && items.length > 0
    ? { create: items }
    : undefined;

export const organizationRepository = {
  async count(filters: OrgFilters) {
    const where = await this.where(filters);
    return prisma.organization.count({ where });
  },

  where(filters: OrgFilters): Prisma.OrganizationWhereInput {
    const where: Prisma.OrganizationWhereInput = {};

    const search = orString(["name", "city", "country", "state"], filters.q);
    if (search) Object.assign(where, search);

    if (filters.country) where.countryCode = filters.country;
    if (filters.city) where.city = filters.city;
    if (filters.status) where.status = filters.status;

    if (filters.fromDate || filters.toDate) {
      where.createdAt = {};
      if (filters.fromDate) where.createdAt.gte = new Date(filters.fromDate);
      if (filters.toDate) where.createdAt.lte = new Date(filters.toDate);
    }

    return where;
  },

  async branchCountWhere(filters: OrgFilters): Promise<Prisma.OrganizationWhereInput> {
    if (!filters.minBranches && !filters.maxBranches) return {};

    const [grouped, allOrgs] = await Promise.all([
      prisma.branch.groupBy({
        by: ["organizationId"],
        _count: { _all: true },
      }),
      prisma.organization.findMany({ select: { id: true } }),
    ]);

    const countMap = new Map(grouped.map((g) => [g.organizationId, g._count._all]));
    const min = filters.minBranches ?? 0;
    const max = filters.maxBranches ?? Number.MAX_SAFE_INTEGER;

    const ids = allOrgs
      .filter((o) => {
        const c = countMap.get(o.id) ?? 0;
        return c >= min && c <= max;
      })
      .map((o) => o.id);

    return { id: { in: ids } };
  },

  async findMany(filters: OrgFilters) {
    const page = filters.page ?? 1;
    const pageSize = filters.pageSize ?? 12;
    const orderBy = filters.sortBy === "branchCount"
      ? { branches: { _count: filters.sortDir ?? "desc" } }
      : { [filters.sortBy ?? "createdAt"]: filters.sortDir ?? "desc" };

    const baseWhere = this.where(filters);
    const extraWhere = await this.branchCountWhere(filters);

    const [items, total] = await Promise.all([
      prisma.organization.findMany({
        where: { ...baseWhere, ...extraWhere },
        orderBy: orderBy as never,
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          name: true,
          logo: true,
          description: true,
          country: true,
          countryCode: true,
          state: true,
          city: true,
          status: true,
          employees: true,
          latitude: true,
          longitude: true,
          foundedAt: true,
          createdAt: true,
          userId: true,
          _count: { select: { branches: true } },
          relationsFrom: { select: { toId: true } },
        },
      }),
      prisma.organization.count({ where: { ...baseWhere, ...extraWhere } }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  },

  findById(id: string) {
    return prisma.organization.findUnique({
      where: { id },
      include: {
        socialNetworks: true,
        branches: {
          orderBy: { createdAt: "asc" },
          include: { socialNetworks: true },
        },
        relationsFrom: { include: { to: true } },
        relationsTo: { include: { from: true } },
        user: { select: { id: true, name: true } },
      },
    });
  },

  create(data: CreateOrganizationInput & { userId: string }) {
    const { socialNetworks, foundedAt, ...rest } = data;
    return prisma.organization.create({
      data: {
        ...rest,
        foundedAt: foundedAt ? new Date(foundedAt) : foundedAt,
        userId: data.userId,
        socialNetworks: nestedSocialNetworks(socialNetworks),
      },
    });
  },

  update(id: string, data: UpdateOrganizationInput) {
    const { socialNetworks, foundedAt, ...rest } = data;
    return prisma.organization.update({
      where: { id },
      data: {
        ...rest,
        foundedAt:
          foundedAt !== undefined
            ? foundedAt
              ? new Date(foundedAt)
              : null
            : undefined,
        ...(socialNetworks !== undefined
          ? {
              socialNetworks: {
                deleteMany: {},
                create: socialNetworks ?? [],
              },
            }
          : {}),
      },
    });
  },

  delete(id: string) {
    return prisma.organization.delete({ where: { id } });
  },

  addRelation(fromId: string, toId: string) {
    return prisma.organizationRelation.upsert({
      where: { fromId_toId: { fromId, toId } },
      update: {},
      create: { fromId, toId },
    });
  },

  removeRelation(fromId: string, toId: string) {
    return prisma.organizationRelation.deleteMany({ where: { fromId, toId } });
  },
};
