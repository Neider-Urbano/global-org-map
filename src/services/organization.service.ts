import type { Branch, Organization, SocialNetwork, User } from "@/generated/prisma/client";
import type {
  ApiListResponse,
  BranchItem,
  OrganizationDetail,
  OrganizationListItem,
  SocialNetworkItem,
  SocialPlatform,
} from "@/types";

export interface ViewOpts {
  isPublic?: boolean;
  canManage?: boolean;
}

type OrgListItemSource = Pick<
  Organization,
  | "id"
  | "name"
  | "logo"
  | "description"
  | "country"
  | "countryCode"
  | "state"
  | "city"
  | "status"
  | "employees"
  | "latitude"
  | "longitude"
  | "foundedAt"
  | "createdAt"
> & {
  userId?: string | null;
  socialNetworks?: SocialNetwork[];
  _count?: { branches: number };
  relationsFrom?: { toId: string }[] | { to: Organization }[];
};

const toSocialNetworkItem = (s: { platform: string; url: string }): SocialNetworkItem => ({
  platform: s.platform as SocialPlatform,
  url: s.url,
});

export function toOrganizationListItem(
  org: OrgListItemSource,
  opts?: ViewOpts,
): OrganizationListItem {
  return {
    id: org.id,
    name: org.name,
    logo: org.logo,
    description: org.description,
    country: org.country,
    countryCode: org.countryCode,
    state: org.state,
    city: org.city,
    status: org.status,
    employees: opts?.isPublic ? null : org.employees,
    latitude: org.latitude,
    longitude: org.longitude,
    branchCount: org._count?.branches ?? 0,
    relatedCount: org.relationsFrom?.length ?? 0,
    foundedAt: org.foundedAt?.toISOString() ?? null,
    createdAt: org.createdAt.toISOString(),
    canManage: opts?.canManage ?? false,
  };
}

export function toBranchItem(branch: Branch & { socialNetworks?: SocialNetwork[] }, opts?: ViewOpts): BranchItem {
  return {
    id: branch.id,
    name: branch.name,
    country: branch.country,
    countryCode: branch.countryCode,
    state: branch.state,
    city: branch.city,
    address: branch.address,
    latitude: branch.latitude,
    longitude: branch.longitude,
    responsibleName: opts?.isPublic ? null : branch.responsibleName,
    responsibleRole: opts?.isPublic ? null : branch.responsibleRole,
    phone: branch.phone,
    email: branch.email,
    schedule: branch.schedule,
    status: branch.status,
    socialNetworks: (branch.socialNetworks ?? []).map(toSocialNetworkItem),
    createdAt: branch.createdAt.toISOString(),
  };
}

export function mapListResponse(
  data: {
    items: OrgListItemSource[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  },
  viewer?: { userId: string } | null,
): ApiListResponse<OrganizationListItem> {
  return {
    items: data.items.map((org) =>
      toOrganizationListItem(org, {
        isPublic: !viewer,
        canManage: viewer ? org.userId === viewer.userId : false,
      }),
    ),
    total: data.total,
    page: data.page,
    pageSize: data.pageSize,
    totalPages: data.totalPages,
  };
}

type OrgDetail = Organization & {
  socialNetworks?: SocialNetwork[];
  branches: (Branch & { socialNetworks?: SocialNetwork[] })[];
  relationsFrom: { to: Organization }[];
  relationsTo: { from: Organization }[];
  user: Pick<User, "id" | "name"> | null;
};

export function toOrganizationDetail(
  org: OrgDetail,
  opts?: ViewOpts,
): OrganizationDetail {
  const isPublic = opts?.isPublic ?? false;
  const related = [
    ...org.relationsFrom.map((r) => r.to),
    ...org.relationsTo.map((r) => r.from),
  ];
  const relatedItems: OrganizationListItem[] = related.map((r) =>
    toOrganizationListItem({ ...r }, opts),
  );
  return {
    ...toOrganizationListItem(
      {
        ...org,
        _count: { branches: org.branches.length },
      },
      opts,
    ),
    website: org.website,
    phone: org.phone,
    email: org.email,
    address: org.address,
    socialNetworks: (org.socialNetworks ?? []).map(toSocialNetworkItem),
    branches: org.branches.map((b) => toBranchItem(b, opts)),
    related: relatedItems,
    user: isPublic ? null : org.user,
  };
}
