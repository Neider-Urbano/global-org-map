import type { Metadata } from "next";
import OrganizationDetailView from "@/components/organizations/organization-detail-view";

export const metadata: Metadata = {
  title: "Detalle de organización",
};

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizationDetailView id={id} />;
}
