import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { organizationRepository } from "@/repositories/organization.repository";
import { toEmbedOrganization } from "@/services/embed.service";
import EmbedMapClient from "@/components/map/EmbedMapClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ companyId: string }>;
}): Promise<Metadata> {
  const { companyId } = await params;
  const org = await organizationRepository.findById(companyId);
  return {
    title: org ? `Mapa embebible · ${org.name}` : "Mapa embebible",
    description: org
      ? `Mapa interactivo con las ubicaciones y sucursales de ${org.name}.`
      : "Mapa embebible",
    robots: { index: false, follow: false },
  };
}

export default async function EmbedMapPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const org = await organizationRepository.findById(companyId);
  if (!org) notFound();

  return (
    <main className="h-screen w-full overflow-hidden bg-[#0b1120]">
      <EmbedMapClient org={toEmbedOrganization(org as never)} />
    </main>
  );
}
