import type { Metadata } from "next";
import OrganizationsView from "@/components/organizations/organizations-view";

export const metadata: Metadata = {
  title: "Organizaciones",
  description:
    "Explora, filtra y administra todas las organizaciones registradas en el monitoreo.",
};

export default function OrganizationsPage() {
  return <OrganizationsView />;
}
