export type OrgStatus = "ACTIVE" | "INACTIVE";
export type BranchStatus = "ACTIVE" | "INACTIVE";
export type Role = "ADMIN" | "EDITOR" | "VIEWER";
export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "youtube"
  | "x"
  | "linkedin"
  | "tiktok"
  | "whatsapp"
  | "other";

export interface SocialNetworkItem {
  platform: SocialPlatform;
  url: string;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface OrganizationListItem {
  id: string;
  name: string;
  logo: string | null;
  description: string | null;
  country: string;
  countryCode: string;
  state: string | null;
  city: string;
  status: OrgStatus;
  employees: number | null;
  latitude: number;
  longitude: number;
  branchCount: number;
  relatedCount: number;
  foundedAt: string | null;
  createdAt: string;
  canManage: boolean;
}

export interface OrganizationDetail extends OrganizationListItem {
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  socialNetworks: SocialNetworkItem[];
  branches: BranchItem[];
  related: OrganizationListItem[];
  user: { id: string; name: string } | null;
}

export interface BranchItem {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  state: string | null;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  responsibleName: string | null;
  responsibleRole: string | null;
  phone: string | null;
  email: string | null;
  schedule: string | null;
  status: BranchStatus;
  socialNetworks: SocialNetworkItem[];
  createdAt: string;
}

export interface SearchResult {
  organizations: {
    id: string;
    name: string;
    logo: string | null;
    city: string;
    country: string;
    countryCode: string;
    status: OrgStatus;
    latitude: number;
    longitude: number;
  }[];
  branches: {
    id: string;
    name: string;
    city: string;
    country: string;
    countryCode: string;
    organizationId: string;
    organizationName: string;
    latitude: number;
    longitude: number;
    status: BranchStatus;
  }[];
  countries: {
    name: string;
    countryCode: string;
    count: number;
  }[];
}

export interface DashboardStats {
  totalOrganizations: number;
  totalBranches: number;
  activeOrganizations: number;
  inactiveOrganizations: number;
  totalEmployees: number;
  totalCountries: number;
  totalCities: number;
  byCountry: { country: string; countryCode: string; count: number }[];
  byCity: { city: string; count: number }[];
  byStatus: { status: OrgStatus; count: number }[];
  byContinent: { continent: string; count: number }[];
  recentOrganizations: OrganizationListItem[];
  heatmap: { latitude: number; longitude: number; weight: number }[];
}

export interface EmbedOrganization {
  id: string;
  name: string;
  logo: string | null;
  status: OrgStatus;
  country: string;
  countryCode: string;
  state: string | null;
  city: string;
  address: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  socialNetworks: SocialNetworkItem[];
  latitude: number;
  longitude: number;
  branches: BranchItem[];
}

export interface OrgFilters {
  q?: string;
  country?: string;
  city?: string;
  status?: OrgStatus;
  minBranches?: number;
  maxBranches?: number;
  fromDate?: string;
  toDate?: string;
  sortBy?: "name" | "createdAt" | "employees" | "branchCount";
  sortDir?: "asc" | "desc";
  page?: number;
  pageSize?: number;
}

export interface ApiListResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface GeoResult {
  lat: number;
  lng: number;
  displayName: string;
  country: string;
  countryCode: string;
  state: string | null;
  city: string | null;
}

export interface OrganizationFormData {
  name: string;
  logo: string | null;
  description: string | null;
  country: string;
  countryCode: string;
  state: string | null;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  website: string | null;
  email: string | null;
  phone: string | null;
  status: OrgStatus;
  employees: number;
  foundedAt: string | null;
  socialNetworks: SocialNetworkItem[];
}

export interface BranchFormData {
  name: string;
  country: string;
  countryCode: string;
  state: string | null;
  city: string;
  address: string;
  latitude: number;
  longitude: number;
  responsibleName: string | null;
  responsibleRole: string | null;
  phone: string | null;
  email: string | null;
  schedule: string | null;
  status: BranchStatus;
  socialNetworks: SocialNetworkItem[];
}
