"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  GeoJSON as LeafletGeoJSON,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { GeoJsonObject } from "geojson";
import type { BranchItem, OrganizationDetail, OrganizationListItem } from "@/types";
import { MAP_STYLES, DEFAULT_MAP_STYLE } from "@/constants/map";
import { branchIcon, dotIcon, hqIcon } from "@/components/map/markers";

export interface MapFocus {
  lat: number;
  lng: number;
  zoom?: number;
  key?: string | number;
}

export interface MapViewProps {
  organizations: OrganizationListItem[];
  selected: OrganizationDetail | null;
  onSelectOrg?: (id: string | null) => void;
  focus?: MapFocus | null;
  picking?: boolean;
  onPick?: (lat: number, lng: number) => void;
  picked?: { lat: number; lng: number } | null;
  mapStyle?: string;
  height?: string;
  interactive?: boolean;
  controlsTopOffset?: number;
}

function FlyController({ focus }: { focus: MapFocus | null }) {
  const map = useMap();
  useEffect(() => {
    if (focus && map) {
      map.flyTo([focus.lat, focus.lng], focus.zoom ?? 4, { duration: 2.2 });
    }
  }, [focus, map]);
  return null;
}

function ClickCatcher({
  picking,
  onPick,
  onSelectOrg,
}: {
  picking?: boolean;
  onPick?: (lat: number, lng: number) => void;
  onSelectOrg?: (id: string | null) => void;
}) {
  useMapEvents({
    click(e) {
      if (picking && onPick) {
        onPick(e.latlng.lat, e.latlng.lng);
      } else if (!picking && onSelectOrg) {
        onSelectOrg(null);
      }
    },
  });
  return null;
}

function CountryOverlay({
  selectedCountry,
  picking,
}: {
  selectedCountry: string | null;
  picking?: boolean;
}) {
  const [geo, setGeo] = useState<GeoJsonObject | null>(null);

  useEffect(() => {
    fetch("/countries.geojson")
      .then((r) => r.json())
      .then((data) => setGeo(data))
      .catch(() => setGeo(null));
  }, []);

  const style = useMemo(
    () => (feature?: GeoJSON.Feature): L.PathOptions => {
      const code = feature?.properties?.["ISO_A3_EH"] ?? feature?.properties?.["ADM0_A3"];
      const isSelected = selectedCountry != null && code === selectedCountry;
      return {
        color: isSelected ? "#22d3ee" : "rgba(120, 150, 200, 0.35)",
        weight: isSelected ? 1.8 : 0.6,
        fillColor: isSelected ? "#06b6d4" : "#1e293b",
        fillOpacity: isSelected ? 0.55 : 0.25,
        dashArray: isSelected ? "6 3" : undefined,
      };
    },
    [selectedCountry],
  );

  if (!geo) return null;

  return (
    <LeafletGeoJSON
      key={`${selectedCountry ?? "none"}-${picking ? "pick" : "view"}`}
      data={geo}
      style={style}
      interactive={false}
    />
  );
}

function SelectedOrgLayers({
  org,
  onSelectBranch,
}: {
  org: OrganizationDetail;
  onSelectBranch?: (b: BranchItem) => void;
}) {
  const hq: [number, number] = [org.latitude, org.longitude];
  const branches = org.branches.filter(
    (b) => b.latitude !== org.latitude || b.longitude !== org.longitude,
  );

  return (
    <>
      {branches.map((b) => (
        <Polyline
          key={`line-${b.id}`}
          positions={[
            hq,
            [b.latitude, b.longitude] as [number, number],
          ]}
          pathOptions={{
            color: "#22d3ee",
            weight: 1.4,
            opacity: 0.85,
            className: "leaflet-connection",
          }}
        />
      ))}
      {branches.map((b) => (
        <Polyline
          key={`line2-${b.id}`}
          positions={[
            hq,
            [b.latitude, b.longitude] as [number, number],
          ]}
          pathOptions={{
            color: "#22d3ee",
            weight: 4,
            opacity: 0.12,
            className: "leaflet-connection-fade",
          }}
        />
      ))}
      <Marker
        position={hq}
        icon={hqIcon(org.logo, true)}
        zIndexOffset={1000}
        bubblingMouseEvents={false}
      />
      {org.branches.map((b) => (
        <Marker
          key={b.id}
          position={[b.latitude, b.longitude]}
          icon={branchIcon(b.status === "ACTIVE")}
          zIndexOffset={500}
          bubblingMouseEvents={false}
          eventHandlers={
            onSelectBranch ? { click: () => onSelectBranch(b) } : undefined
          }
        />
      ))}
    </>
  );
}

function StyleControl({
  current,
  onChange,
  topOffset,
}: {
  current: string;
  onChange: (s: string) => void;
  topOffset: number;
}) {
  return (
    <div
      className="pointer-events-auto absolute right-4 z-[500] flex items-center gap-1 rounded-full glass p-1"
      style={{ top: topOffset }}
    >
      {MAP_STYLES.map((s) => (
        <button
          key={s.id}
          onClick={() => onChange(s.id)}
          className={`pointer-events-auto rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide uppercase transition-all ${
            current === s.id
              ? "bg-cyan-500/20 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.35)] border border-cyan-400/40"
              : "text-slate-400 hover:text-slate-200 border border-transparent"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export default function MapView({
  organizations,
  selected,
  onSelectOrg,
  focus,
  picking = false,
  onPick,
  picked,
  mapStyle = DEFAULT_MAP_STYLE,
  height = "100%",
  interactive = true,
  controlsTopOffset = 16,
}: MapViewProps) {
  const [styleId, setStyleId] = useState(mapStyle);
  const style = MAP_STYLES.find((s) => s.id === styleId) ?? MAP_STYLES[0];

  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const hqPoint: [number, number] | null = selected
    ? [selected.latitude, selected.longitude]
    : null;

  if (!isClient) {
    return (
      <div
        className="relative w-full overflow-hidden bg-[#0b1120] grid-bg"
        style={{ height }}
      />
    );
  }

  return (
    <div className="relative w-full overflow-hidden" style={{ height }}>
      <MapContainer
        center={[20, 0]}
        zoom={2.4}
        minZoom={2}
        maxZoom={18}
        zoomControl={false}
        worldCopyJump={true}
        scrollWheelZoom
        className="h-full w-full"
        style={{ background: "#0b1120" }}
      >
        <ZoomControl position="bottomright" />
        <TileLayer
          key={style.id}
          url={style.url}
          attribution={style.attribution}
          minZoom={style.minZoom}
          maxZoom={style.maxZoom}
        />

        <CountryOverlay
          selectedCountry={selected?.countryCode ?? null}
          picking={picking}
        />

        {interactive && (
          <ClickCatcher
            picking={picking}
            onPick={onPick}
            onSelectOrg={onSelectOrg}
          />
        )}

        {!picking && onSelectOrg && (
          <>
            {organizations.map((org) =>
              selected?.id === org.id ? null : (
                <Marker
                  key={org.id}
                  position={[org.latitude, org.longitude]}
                  icon={dotIcon(org.status === "ACTIVE")}
                  eventHandlers={{ click: () => onSelectOrg(org.id) }}
                  bubblingMouseEvents={false}
                />
              ),
            )}
          </>
        )}

        {selected && (
          <SelectedOrgLayers org={selected} />
        )}

        {picking && picked && (
          <Marker
            position={[picked.lat, picked.lng]}
            icon={hqIcon("◉", true)}
            zIndexOffset={2000}
          />
        )}

        {focus && <FlyController focus={focus} />}
      </MapContainer>

      {/* Scanline overlay */}
      <div className="pointer-events-none absolute inset-0 z-[400] overflow-hidden">
        <div className="absolute inset-x-0 h-24 opacity-30 bg-gradient-to-b from-cyan-400/10 via-transparent to-transparent" style={{ animation: "scan-y 7s ease-in-out infinite" }} />
      </div>

      {/* Style control */}
      {interactive && (
        <StyleControl current={styleId} onChange={setStyleId} topOffset={controlsTopOffset} />
      )}

      {/* Status legend */}
      {interactive && !picking && (
        <div className="pointer-events-none absolute bottom-5 left-4 z-[500] flex items-center gap-4 rounded-full glass px-4 py-2 text-[11px] text-slate-300">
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
      )}

      {/* Picking hint */}
      {picking && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-[500] -translate-x-1/2 -translate-y-1/2">
          <div className="h-16 w-16 rounded-full border-2 border-dashed border-cyan-400/70 shadow-[0_0_25px_rgba(34,211,238,0.45)] flex items-center justify-center">
            <div className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,1)]" />
          </div>
        </div>
      )}
      {picking && (
        <div className="pointer-events-none absolute bottom-5 left-1/2 z-[500] -translate-x-1/2 rounded-full glass px-5 py-2.5 text-xs text-cyan-100">
          Haz clic sobre el mapa para guardar las coordenadas
        </div>
      )}

      {/* Coordinates readout */}
      {hqPoint && !picking && (
        <div className="pointer-events-none absolute right-4 bottom-24 z-[500] rounded-lg glass px-3 py-1.5 font-mono text-[11px] text-slate-400">
          {hqPoint[0].toFixed(4)}, {hqPoint[1].toFixed(4)}
        </div>
      )}
    </div>
  );
}
