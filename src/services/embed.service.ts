import type { Branch, Organization, SocialNetwork } from "@/generated/prisma/client";
import type { EmbedOrganization } from "@/types";
import { toBranchItem } from "@/services/organization.service";

export function toEmbedOrganization(
  org: Organization & {
    branches?: Branch[];
    socialNetworks?: SocialNetwork[];
  },
): EmbedOrganization {
  return {
    id: org.id,
    name: org.name,
    logo: org.logo,
    status: org.status,
    country: org.country,
    countryCode: org.countryCode,
    state: org.state,
    city: org.city,
    address: org.address,
    website: org.website,
    phone: org.phone,
    email: org.email,
    socialNetworks: (org.socialNetworks ?? []).map((s) => ({
      platform: s.platform as EmbedOrganization["socialNetworks"][number]["platform"],
      url: s.url,
    })),
    latitude: org.latitude,
    longitude: org.longitude,
    branches: (org.branches ?? []).map((b) => toBranchItem(b)),
  };
}
