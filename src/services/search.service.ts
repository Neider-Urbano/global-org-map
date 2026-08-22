import { prisma } from "@/lib/db";
import type { SearchResult } from "@/types";

export async function globalSearch(q: string, limit = 6): Promise<SearchResult> {
  const query = q.trim();
  if (!query) {
    return { organizations: [], branches: [], countries: [] };
  }

  const contains = { contains: query, mode: "insensitive" as const };

  const [organizations, branches, countries] = await Promise.all([
    prisma.organization.findMany({
      where: { OR: [{ name: contains }, { city: contains }, { country: contains }] },
      take: limit,
      select: {
        id: true,
        name: true,
        logo: true,
        city: true,
        country: true,
        countryCode: true,
        status: true,
        latitude: true,
        longitude: true,
      },
    }),
    prisma.branch.findMany({
      where: {
        OR: [
          { name: contains },
          { city: contains },
          { country: contains },
          { responsibleName: contains },
        ],
      },
      take: limit,
      select: {
        id: true,
        name: true,
        city: true,
        country: true,
        countryCode: true,
        status: true,
        latitude: true,
        longitude: true,
        organization: { select: { id: true, name: true } },
      },
    }),
    prisma.organization.groupBy({
      by: ["countryCode"],
      _count: { _all: true },
      where: { OR: [{ country: contains }, { countryCode: { contains: query, mode: "insensitive" } }] },
      orderBy: { _count: { countryCode: "desc" } },
      take: limit,
    }),
  ]);

  return {
    organizations: organizations.map((o) => ({
      id: o.id,
      name: o.name,
      logo: o.logo,
      city: o.city,
      country: o.country,
      countryCode: o.countryCode,
      status: o.status,
      latitude: o.latitude,
      longitude: o.longitude,
    })),
    branches: branches.map((b) => ({
      id: b.id,
      name: b.name,
      city: b.city,
      country: b.country,
      countryCode: b.countryCode,
      status: b.status,
      latitude: b.latitude,
      longitude: b.longitude,
      organizationId: b.organization.id,
      organizationName: b.organization.name,
    })),
    countries: countries.map((c) => ({
      name: c.countryCode,
      countryCode: c.countryCode,
      count: c._count._all,
    })),
  };
}
