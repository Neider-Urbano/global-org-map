import { prisma } from "@/lib/db";
import { COUNTRIES, getCountryByCode } from "@/data/countries";
import type { DashboardStats } from "@/types";
import { toOrganizationListItem } from "@/services/organization.service";

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalOrganizations,
    totalBranches,
    activeOrganizations,
    inactiveOrganizations,
    totalEmployees,
    byCountry,
    byCity,
    byStatus,
    recent,
    branchPoints,
  ] = await Promise.all([
    prisma.organization.count(),
    prisma.branch.count(),
    prisma.organization.count({ where: { status: "ACTIVE" } }),
    prisma.organization.count({ where: { status: "INACTIVE" } }),
    prisma.organization.aggregate({ _sum: { employees: true } }),
    prisma.organization.groupBy({
      by: ["countryCode"],
      _count: { _all: true },
      orderBy: { _count: { countryCode: "desc" } },
      take: 20,
    }),
    prisma.organization.groupBy({
      by: ["city"],
      _count: { _all: true },
      orderBy: { _count: { city: "desc" } },
      take: 10,
    }),
    prisma.organization.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { _count: { select: { branches: true } } },
    }),
    prisma.branch.findMany({
      select: { latitude: true, longitude: true, city: true },
    }),
  ]);

  const countryNames = new Map(
    byCountry.map((c) => [
      c.countryCode,
      getCountryByCode(c.countryCode)?.nameEs ?? c.countryCode,
    ]),
  );

  const continentByCode = new Map(
    COUNTRIES.map((c) => [c.code, c.continent]),
  );
  const continentCount = new Map<string, number>();
  for (const c of byCountry) {
    const continent = continentByCode.get(c.countryCode) ?? "Otros";
    continentCount.set(continent, (continentCount.get(continent) ?? 0) + c._count._all);
  }

  const heatMap = new Map<string, { latitude: number; longitude: number; weight: number }>();
  for (const b of branchPoints) {
    const key = `${b.latitude.toFixed(1)},${b.longitude.toFixed(1)}`;
    const existing = heatMap.get(key);
    if (existing) existing.weight += 1;
    else
      heatMap.set(key, {
        latitude: b.latitude,
        longitude: b.longitude,
        weight: 1,
      });
  }

  return {
    totalOrganizations,
    totalBranches,
    activeOrganizations,
    inactiveOrganizations,
    totalEmployees: totalEmployees._sum.employees ?? 0,
    totalCountries: byCountry.length,
    totalCities: byCity.length,
    byCountry: byCountry.map((c) => ({
      country: countryNames.get(c.countryCode) ?? c.countryCode,
      countryCode: c.countryCode,
      count: c._count._all,
    })),
    byCity: byCity.map((c) => ({ city: c.city, count: c._count._all })),
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count._all })),
    byContinent: Array.from(continentCount.entries()).map(([continent, count]) => ({
      continent,
      count,
    })),
    recentOrganizations: recent.map((r) => toOrganizationListItem(r as never)),
    heatmap: Array.from(heatMap.values()).sort((a, b) => b.weight - a.weight),
  };
}
