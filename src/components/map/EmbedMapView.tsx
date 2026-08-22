"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { MAP_STYLES } from "@/constants/map";
import { branchIcon, hqIcon } from "@/components/map/markers";
import { STATUS_LABEL } from "@/constants";
import type { BranchItem, EmbedOrganization } from "@/types";

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  const key = points.map((p) => `${p[0]},${p[1]}`).join("|");
  useEffect(() => {
    if (!map) return;
    if (points.length <= 1) {
      map.setView(points[0] ?? [20, 0], points.length === 1 ? 6 : 2.4);
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 14 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

function LocationRow({
  icon,
  text,
  href,
}: {
  icon: React.ReactNode;
  text: string;
  href?: string;
}) {
  return (
    <div className="flex items-start gap-1.5 text-[11px] text-slate-300">
      <span className="mt-px shrink-0 text-slate-500">{icon}</span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-300 hover:underline"
        >
          {text}
        </a>
      ) : (
        <span>{text}</span>
      )}
    </div>
  );
}

function HqPopupContent({ org }: { org: EmbedOrganization }) {
  const location = [org.city, org.state && `, ${org.state}`, org.country]
    .filter(Boolean)
    .join("");
  return (
    <div className="min-w-[210px] font-sans">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-sm">
          {org.logo || "◈"}
        </span>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold text-white">
            {org.name}
          </div>
          <div className="text-[9px] tracking-widest text-cyan-300 uppercase">
            Sede principal
          </div>
        </div>
      </div>
      <div className="mt-2.5 space-y-1">
        <LocationRow
          icon={<MapPin className="h-3 w-3" />}
          text={[org.address && `${org.address} · `, location].filter(Boolean).join("")}
        />
        {org.phone && (
          <LocationRow icon={<Phone className="h-3 w-3" />} text={org.phone} />
        )}
        {org.email && (
          <LocationRow icon={<Mail className="h-3 w-3" />} text={org.email} />
        )}
        {org.website && (
          <LocationRow
            icon={<Globe className="h-3 w-3" />}
            text={org.website}
            href={org.website}
          />
        )}
      </div>
    </div>
  );
}

function BranchPopupContent({
  orgName,
  branch,
}: {
  orgName: string;
  branch: BranchItem;
}) {
  const location = [branch.city, branch.state && `, ${branch.state}`, branch.country]
    .filter(Boolean)
    .join("");
  return (
    <div className="min-w-[210px] font-sans">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-violet-400/40 bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-sm">
          ◈
        </span>
        <div className="min-w-0">
          <div className="truncate text-[13px] font-bold text-white">
            {branch.name}
          </div>
          <div className="text-[9px] tracking-widest text-violet-300 uppercase">
            Sucursal · {orgName}
          </div>
        </div>
      </div>
      <div className="mt-2.5 space-y-1">
        <LocationRow
          icon={<MapPin className="h-3 w-3" />}
          text={[branch.address && `${branch.address} · `, location].filter(Boolean).join("")}
        />
        {branch.responsibleName && (
          <LocationRow
            icon={<span className="font-semibold text-slate-400">R</span>}
            text={
              branch.responsibleRole
                ? `${branch.responsibleName} · ${branch.responsibleRole}`
                : branch.responsibleName
            }
          />
        )}
        {branch.phone && (
          <LocationRow icon={<Phone className="h-3 w-3" />} text={branch.phone} />
        )}
        {branch.email && (
          <LocationRow icon={<Mail className="h-3 w-3" />} text={branch.email} />
        )}
        {branch.schedule && (
          <LocationRow icon={<Globe className="h-3 w-3" />} text={branch.schedule} />
        )}
        <div
          className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-semibold ${
            branch.status === "ACTIVE"
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-slate-500/20 text-slate-400"
          }`}
        >
          {STATUS_LABEL[branch.status]}
        </div>
      </div>
    </div>
  );
}

export default function EmbedMapView({ org }: { org: EmbedOrganization }) {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const points = useMemo<[number, number][]>(
    () => [
      [org.latitude, org.longitude],
      ...org.branches.map(
        (b) => [b.latitude, b.longitude] as [number, number],
      ),
    ],
    [org],
  );

  const branchesAway = useMemo(
    () =>
      org.branches.filter(
        (b) => b.latitude !== org.latitude || b.longitude !== org.longitude,
      ),
    [org],
  );

  if (!isClient) {
    return <div className="relative h-full w-full bg-[#0b1120] grid-bg" />;
  }

  const style = MAP_STYLES[0];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b1120]">
      <MapContainer
        center={[20, 0]}
        zoom={2.4}
        minZoom={2}
        maxZoom={18}
        zoomControl={true}
        worldCopyJump={true}
        scrollWheelZoom
        className="h-full w-full"
        style={{ background: "#0b1120" }}
      >
        <TileLayer
          url={style.url}
          attribution={style.attribution}
          minZoom={style.minZoom}
          maxZoom={style.maxZoom}
        />

        {branchesAway.map((b) => {
          const positions: [number, number][] = [
            [org.latitude, org.longitude],
            [b.latitude, b.longitude],
          ];
          return (
            <div key={b.id}>
              <Polyline
                positions={positions}
                pathOptions={{
                  color: "#22d3ee",
                  weight: 1.4,
                  opacity: 0.85,
                  className: "leaflet-connection",
                }}
              />
              <Polyline
                positions={positions}
                pathOptions={{
                  color: "#22d3ee",
                  weight: 4,
                  opacity: 0.12,
                  className: "leaflet-connection-fade",
                }}
              />
            </div>
          );
        })}

        <Marker
          position={[org.latitude, org.longitude]}
          icon={hqIcon(org.logo, true)}
          zIndexOffset={1000}
          bubblingMouseEvents={false}
        >
          <Popup maxWidth={280} closeButton>
            <HqPopupContent org={org} />
          </Popup>
        </Marker>

        {org.branches.map((b) => (
          <Marker
            key={b.id}
            position={[b.latitude, b.longitude]}
            icon={branchIcon(b.status === "ACTIVE")}
            zIndexOffset={500}
            bubblingMouseEvents={false}
          >
            <Popup maxWidth={280} closeButton>
              <BranchPopupContent orgName={org.name} branch={b} />
            </Popup>
          </Marker>
        ))}

        <FitBounds points={points} />
      </MapContainer>

      {/* Legend */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-[500] flex items-center gap-4 rounded-full glass px-4 py-2 text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
          Sede principal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]" />
          Sucursal
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-slate-500" />
          Inactiva
        </span>
      </div>
    </div>
  );
}
