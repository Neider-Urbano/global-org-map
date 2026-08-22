"use client";

import dynamic from "next/dynamic";
import type { EmbedOrganization } from "@/types";

const EmbedMapView = dynamic(
  () => import("@/components/map/EmbedMapView"),
  {
    ssr: false,
    loading: () => (
      <div className="grid h-full w-full place-items-center bg-[#0b1120] grid-bg">
        <div className="h-8 w-8 animate-pulse rounded-full border border-cyan-400/30 bg-cyan-500/10" />
      </div>
    ),
  },
);

export default function EmbedMapClient({ org }: { org: EmbedOrganization }) {
  return <EmbedMapView org={org} />;
}
