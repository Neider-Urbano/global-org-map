"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import AppNav, { type SearchTarget } from "@/components/main/app-nav";
import OrgSidebar from "@/components/main/org-sidebar";
import OrgPanel from "@/components/main/org-panel";
import OrgFormDialog from "@/components/main/org-form-dialog";
import { useOrganization, useOrganizations } from "@/hooks/use-organizations";
import type { MapFocus } from "@/components/map/MapView";
import type { OrganizationDetail } from "@/types";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

export default function MapPageView() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [formOrg, setFormOrg] = useState<OrganizationDetail | null | undefined>(undefined);

  const listQuery = useOrganizations({
    page: 1,
    pageSize: 100,
    sortBy: "name",
    sortDir: "asc",
  });
  const detailQuery = useOrganization(selectedId);

  const organizations = useMemo(() => listQuery.data?.items ?? [], [listQuery.data]);
  const selected = selectedId && detailQuery.data ? detailQuery.data : null;

  const handleSelect = useCallback(
    (id: string) => {
      const org = organizations.find((o) => o.id === id);
      setSelectedId(id);
      setFocus({
        lat: org?.latitude ?? 20,
        lng: org?.longitude ?? 0,
        zoom: org ? 4 : 3,
        key: `org-${id}-${Date.now()}`,
      });
    },
    [organizations],
  );

  const handleMapSelect = useCallback((id: string | null) => {
    if (id === null) {
      setSelectedId(null);
      return;
    }
    setSelectedId(id);
  }, []);

  const handleNavigate = useCallback(
    (target: SearchTarget) => {
      if (target.organizationId) {
        setSelectedId(target.organizationId);
      } else {
        setSelectedId(null);
      }
      setFocus({ ...target.focus, key: `${target.kind}-${Date.now()}` });
    },
    [],
  );

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[var(--app-bg)]">
      {/* Map */}
      <div className="absolute inset-0">
        <MapView
          height="100%"
          organizations={organizations}
          selected={selected}
          focus={focus}
          onSelectOrg={handleMapSelect}
          controlsTopOffset={88}
        />
      </div>

      {/* Top nav */}
      <AppNav onNavigateTarget={handleNavigate} />

      {/* Left sidebar */}
      <aside className="pointer-events-auto absolute top-20 left-4 bottom-4 z-[600] hidden w-72 xl:w-80 md:block">
        <OrgSidebar
          organizations={organizations}
          selectedId={selectedId}
          loading={listQuery.isLoading}
          total={listQuery.data?.total}
          onSelect={handleSelect}
          onCreate={() => setFormOrg(null)}
        />
      </aside>

      {/* Right detail panel */}
      <AnimatePresence>
        {selected && (
          <OrgPanel
            org={selected}
            onClose={() => setSelectedId(null)}
            onEdit={() => setFormOrg(selected)}
          />
        )}
      </AnimatePresence>

      <OrgFormDialog
        open={formOrg !== undefined}
        onOpenChange={(open) => {
          if (!open) setFormOrg(undefined);
        }}
        org={formOrg === undefined ? null : formOrg}
        onCreated={(org) => {
          setSelectedId(org.id);
        }}
      />
    </div>
  );
}
