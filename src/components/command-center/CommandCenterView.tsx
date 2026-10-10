"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import BranchSidebar, { sidebarInset } from "@/components/command-center/BranchSidebar";
import RolesPermissionsManager from "@/components/command-center/RolesPermissionsManager";
import EmbedCodeGenerator from "@/components/command-center/EmbedCodeGenerator";
import { branchToSite, orgToSite, type Site } from "@/components/command-center/types";
import { useAuth } from "@/components/providers";
import { useOrganization, useOrganizations } from "@/hooks/use-organizations";

const LiveMapDashboard = dynamic(() => import("@/components/command-center/LiveMapDashboard"), {
  ssr: false,
  loading: () => <div className="grid-bg h-full w-full bg-[#070b14]" />,
});

export default function CommandCenterView() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [expandedOrgId, setExpandedOrgId] = useState<string | null>(null);

  const list = useOrganizations({ page: 1, pageSize: 100, sortBy: "name", sortDir: "asc" });
  const detail = useOrganization(expandedOrgId);

  const organizations = useMemo(() => list.data?.items ?? [], [list.data]);
  const hqSites = useMemo(() => organizations.map(orgToSite), [organizations]);

  // Las sucursales sólo se piden para la organización expandida: el listado no las incluye.
  const branchSites = useMemo(() => {
    const org = detail.data;
    if (!org) return [];
    return org.branches.map((b) => branchToSite(b, org));
  }, [detail.data]);

  const sites = useMemo(() => {
    if (!expandedOrgId) return hqSites;
    const isExpanded = (s: Site) => s.organizationId === expandedOrgId;
    return [...hqSites.filter(isExpanded), ...branchSites, ...hqSites.filter((s) => !isExpanded(s))];
  }, [hqSites, branchSites, expandedOrgId]);

  const handleSelect = (site: Site | null) => {
    setSelectedId(site?.id ?? null);
    setExpandedOrgId(site?.organizationId ?? null);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <section className="relative h-[calc(100dvh-61px)] min-h-[560px] w-full overflow-hidden border-b border-white/[0.06]">
        <LiveMapDashboard
          sites={sites}
          selectedId={selectedId}
          onSelect={handleSelect}
          overlayInsetLeft={sidebarInset(sidebarOpen)}
        />
        <BranchSidebar
          sites={sites}
          isLoading={list.isLoading}
          open={sidebarOpen}
          onOpenChange={setSidebarOpen}
          selectedId={selectedId}
          onSelect={handleSelect}
          subtitle={
            detail.data ? `${detail.data.name} · ${detail.data.branches.length} sucursales` : "Selecciona una sede para ver sus sucursales"
          }
        />
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 sm:px-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <RolesPermissionsManager readOnly={user?.role !== "ADMIN"} />
        <EmbedCodeGenerator organizations={organizations} />
      </div>
    </div>
  );
}
