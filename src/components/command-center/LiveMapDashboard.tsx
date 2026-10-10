"use client";

import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Command, Filter, MapPin, Search, X } from "lucide-react";
import { MAP_STYLES, DEFAULT_CENTER, DEFAULT_ZOOM } from "@/constants/map";
import { cn } from "@/lib/utils";
import type { Site } from "@/components/command-center/types";

/*
 * Este módulo toca `window` a través de Leaflet: impórtalo siempre con
 * `next/dynamic` y `{ ssr: false }` desde el componente padre.
 */

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export interface LiveMapDashboardProps {
  sites: Site[];
  selectedId: string | null;
  onSelect: (site: Site | null) => void;
  /** Ancho (px) ocupado por un panel lateral; desplaza los controles flotantes. */
  overlayInsetLeft?: number;
  className?: string;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const darkStyle = MAP_STYLES.find((s) => s.id === "dark") ?? MAP_STYLES[0];

export default function LiveMapDashboard({
  sites,
  selectedId,
  onSelect,
  overlayInsetLeft = 0,
  className,
}: LiveMapDashboardProps) {
  const [hiddenTeams, setHiddenTeams] = useState<ReadonlySet<string>>(() => new Set());
  const [status, setStatus] = useState<StatusFilter>("ALL");

  const teams = useMemo(() => {
    const byId = new Map<string, { id: string; name: string; count: number }>();
    for (const s of sites) {
      const t = byId.get(s.organizationId);
      if (t) t.count += 1;
      else byId.set(s.organizationId, { id: s.organizationId, name: s.organizationName, count: 1 });
    }
    return [...byId.values()].sort((a, b) => b.count - a.count);
  }, [sites]);

  const visible = useMemo(
    () =>
      sites.filter(
        (s) =>
          !hiddenTeams.has(s.organizationId) && (status === "ALL" || s.status === status),
      ),
    [sites, hiddenTeams, status],
  );

  const selected = sites.find((s) => s.id === selectedId) ?? null;

  const toggleTeam = (id: string) =>
    setHiddenTeams((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className={cn("relative isolate h-full w-full overflow-hidden bg-[#070b14]", className)}>
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={DEFAULT_ZOOM}
        minZoom={2}
        maxZoom={18}
        zoomControl={false}
        worldCopyJump
        className="h-full w-full"
        style={{ background: "#070b14" }}
      >
        <TileLayer url={darkStyle.url} attribution={darkStyle.attribution} />
        <ZoomControl position="bottomright" />
        <FlyToSelected site={selected} />
        <DeselectOnMapClick onDeselect={() => onSelect(null)} />

        {visible.map((site) => (
          <PortalMarker
            key={site.id}
            position={[site.latitude, site.longitude]}
            zIndexOffset={site.id === selectedId ? 1000 : site.kind === "hq" ? 200 : 0}
            onClick={() => onSelect(site)}
          >
            <SitePin site={site} selected={site.id === selectedId} />
          </PortalMarker>
        ))}
      </MapContainer>

      {/* Viñeta sutil: concentra la mirada en el centro del lienzo */}
      <div className="pointer-events-none absolute inset-0 z-[401] bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(3_6_12/0.65))]" />

      <motion.div
        className="pointer-events-none absolute inset-y-0 right-0 z-[600] flex flex-col p-4"
        initial={false}
        animate={{ left: overlayInsetLeft }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      >
        <div className="flex items-start gap-2">
          <QuickSearch sites={sites} onPick={onSelect} />
          <TeamFilter
            teams={teams}
            hiddenTeams={hiddenTeams}
            onToggleTeam={toggleTeam}
            onReset={() => setHiddenTeams(new Set())}
            status={status}
            onStatusChange={setStatus}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5, ease: EASE_OUT }}
          className="glass mt-auto flex w-fit items-center gap-3 rounded-full px-3.5 py-1.5 font-mono text-[10.5px] tracking-wider text-[var(--app-text-dim)] uppercase"
        >
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
          </span>
          En vivo
          <span className="h-3 w-px bg-white/10" />
          <span className="tabular-nums text-[var(--app-text)]">{visible.length}</span>/
          <span className="tabular-nums">{sites.length}</span> puntos
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Marcadores                                                          */
/* ------------------------------------------------------------------ */

/**
 * Marker cuyo icono es un nodo DOM estable en el que React renderiza vía
 * portal. Así los pines pueden usar iconos de lucide-react, estado y
 * transiciones sin serializar HTML a string.
 */
function PortalMarker({
  position,
  zIndexOffset,
  onClick,
  children,
}: {
  position: [number, number];
  zIndexOffset: number;
  onClick: () => void;
  children: ReactNode;
}) {
  const [container] = useState(() => document.createElement("div"));
  const icon = useMemo(
    () =>
      L.divIcon({
        html: container,
        className: "orb-marker",
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      }),
    [container],
  );

  return (
    <Marker
      position={position}
      icon={icon}
      zIndexOffset={zIndexOffset}
      bubblingMouseEvents={false}
      eventHandlers={{ click: onClick }}
    >
      {createPortal(children, container)}
    </Marker>
  );
}

function SitePin({ site, selected }: { site: Site; selected: boolean }) {
  const active = site.status === "ACTIVE";
  const Icon = site.kind === "hq" ? Building2 : MapPin;

  return (
    <div className="group relative grid size-10 place-items-center" title={site.name}>
      {active && (
        <span
          className={cn(
            "absolute rounded-full opacity-60 animate-ping [animation-duration:2.4s]",
            site.kind === "hq" ? "size-7 bg-cyan-400/40" : "size-5 bg-violet-400/40",
          )}
        />
      )}
      {selected && (
        <motion.span
          layoutId="orb-selected-ring"
          className="absolute size-10 rounded-full border border-cyan-300/80 shadow-[0_0_18px_rgb(34_211_238/0.55)]"
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
        />
      )}
      <span
        className={cn(
          "relative grid place-items-center rounded-[9px] border backdrop-blur-sm transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:scale-110",
          site.kind === "hq" ? "size-7" : "size-5.5 rounded-full",
          active
            ? site.kind === "hq"
              ? "border-cyan-300/70 bg-cyan-950/80 text-cyan-200 shadow-[0_0_14px_rgb(34_211_238/0.45)]"
              : "border-violet-300/60 bg-violet-950/80 text-violet-200 shadow-[0_0_12px_rgb(167_139_250/0.4)]"
            : "border-slate-500/50 bg-slate-900/80 text-slate-400",
          selected && "scale-110",
        )}
      >
        <Icon className={site.kind === "hq" ? "size-3.5" : "size-3"} strokeWidth={2.25} />
      </span>
    </div>
  );
}

function FlyToSelected({ site }: { site: Site | null }) {
  const map = useMap();
  useEffect(() => {
    if (!site) return;
    map.flyTo([site.latitude, site.longitude], Math.max(map.getZoom(), site.kind === "hq" ? 5 : 7), {
      duration: 1.6,
    });
  }, [map, site]);
  return null;
}

function DeselectOnMapClick({ onDeselect }: { onDeselect: () => void }) {
  useMapEvents({ click: onDeselect });
  return null;
}

/* ------------------------------------------------------------------ */
/* Controles flotantes                                                 */
/* ------------------------------------------------------------------ */

function QuickSearch({ sites, onPick }: { sites: Site[]; onPick: (s: Site) => void }) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query);

  const results = useMemo(() => {
    const q = deferred.trim().toLocaleLowerCase();
    if (q.length < 2) return [];
    return sites
      .filter((s) =>
        [s.name, s.city, s.country, s.organizationName].some((f) =>
          f.toLocaleLowerCase().includes(q),
        ),
      )
      .slice(0, 6);
  }, [sites, deferred]);

  // Atajo global "/" para enfocar la búsqueda, como en una consola de mando.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(target.tagName)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = (site: Site) => {
    onPick(site);
    setQuery("");
    inputRef.current?.blur();
  };

  const open = focused && results.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="pointer-events-auto relative w-full max-w-sm"
    >
      <label className="glass-strong flex h-10 items-center gap-2.5 rounded-xl px-3 transition-shadow focus-within:shadow-[0_0_0_1px_rgb(34_211_238/0.35),0_0_24px_-6px_rgb(34_211_238/0.4)]">
        <Search className="size-4 shrink-0 text-[var(--app-text-faint)]" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCursor(0);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQuery("");
              e.currentTarget.blur();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setCursor((c) => Math.min(c + 1, results.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setCursor((c) => Math.max(c - 1, 0));
            } else if (e.key === "Enter" && results[cursor]) {
              pick(results[cursor]);
            }
          }}
          placeholder="Buscar sede, ciudad o equipo"
          aria-label="Buscar sedes"
          className="min-w-0 flex-1 bg-transparent text-sm text-[var(--app-text)] outline-none placeholder:text-[var(--app-text-faint)]"
        />
        {query ? (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setQuery("")}
            className="grid size-5 place-items-center rounded text-[var(--app-text-faint)] hover:text-[var(--app-text)]"
            aria-label="Limpiar búsqueda"
          >
            <X className="size-3.5" />
          </button>
        ) : (
          <kbd className="hidden items-center gap-0.5 rounded border border-white/10 px-1.5 font-mono text-[10px] text-[var(--app-text-faint)] sm:flex">
            <Command className="size-2.5" />/
          </kbd>
        )}
      </label>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="glass-strong absolute inset-x-0 top-full mt-2 origin-top overflow-hidden rounded-xl p-1"
          >
            {results.map((site, i) => (
              <li key={site.id} role="option" aria-selected={i === cursor}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => pick(site)}
                  className="relative flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left"
                >
                  {i === cursor && (
                    <motion.span
                      layoutId="orb-search-cursor"
                      className="absolute inset-0 rounded-lg bg-cyan-400/10 ring-1 ring-cyan-400/20"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span className="relative grid size-7 shrink-0 place-items-center rounded-md border border-white/10 bg-white/[0.03]">
                    {site.kind === "hq" ? (
                      <Building2 className="size-3.5 text-cyan-300" />
                    ) : (
                      <MapPin className="size-3.5 text-violet-300" />
                    )}
                  </span>
                  <span className="relative min-w-0">
                    <span className="block truncate text-[13px] text-[var(--app-text)]">{site.name}</span>
                    <span className="block truncate text-[11px] text-[var(--app-text-faint)]">
                      {site.city}, {site.country}
                      {site.kind === "branch" && ` · ${site.organizationName}`}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function TeamFilter({
  teams,
  hiddenTeams,
  onToggleTeam,
  onReset,
  status,
  onStatusChange,
}: {
  teams: { id: string; name: string; count: number }[];
  hiddenTeams: ReadonlySet<string>;
  onToggleTeam: (id: string) => void;
  onReset: () => void;
  status: StatusFilter;
  onStatusChange: (s: StatusFilter) => void;
}) {
  const [open, setOpen] = useState(false);
  const activeFilters = hiddenTeams.size + (status === "ALL" ? 0 : 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, filter: "blur(4px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ delay: 0.08, duration: 0.5, ease: EASE_OUT }}
      className="pointer-events-auto relative"
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "glass-strong flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] text-[var(--app-text-dim)] transition-colors hover:text-[var(--app-text)] active:scale-[0.97]",
          open && "text-[var(--app-text)]",
        )}
      >
        <Filter className="size-3.5" />
        <span className="hidden sm:inline">Equipos</span>
        <AnimatePresence>
          {activeFilters > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="grid h-4 min-w-4 place-items-center rounded-full bg-cyan-400 px-1 text-[10px] font-semibold text-slate-950"
            >
              {activeFilters}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="glass-strong absolute top-full right-0 mt-2 w-72 origin-top-right rounded-xl p-3"
          >
            <div className="mb-2 font-mono text-[10px] tracking-[0.14em] text-[var(--app-text-faint)] uppercase">
              Estado
            </div>
            <div className="relative mb-4 grid grid-cols-3 rounded-lg border border-white/[0.06] bg-black/20 p-0.5">
              {(["ALL", "ACTIVE", "INACTIVE"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onStatusChange(s)}
                  className={cn(
                    "relative rounded-md py-1 text-[11.5px] transition-colors",
                    status === s ? "text-[var(--app-text)]" : "text-[var(--app-text-faint)] hover:text-[var(--app-text-dim)]",
                  )}
                >
                  {status === s && (
                    <motion.span
                      layoutId="orb-status-pill"
                      className="absolute inset-0 rounded-md bg-white/[0.07] ring-1 ring-white/10"
                      transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    />
                  )}
                  <span className="relative">
                    {s === "ALL" ? "Todas" : s === "ACTIVE" ? "Activas" : "Inactivas"}
                  </span>
                </button>
              ))}
            </div>

            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[var(--app-text-faint)] uppercase">
                Equipos · {teams.length}
              </span>
              {hiddenTeams.size > 0 && (
                <button type="button" onClick={onReset} className="text-[11px] text-cyan-300 hover:text-cyan-200">
                  Mostrar todos
                </button>
              )}
            </div>
            <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
              {teams.map((team, i) => {
                const on = !hiddenTeams.has(team.id);
                return (
                  <motion.button
                    key={team.id}
                    type="button"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.025, 0.25) }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => onToggleTeam(team.id)}
                    aria-pressed={on}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] transition-colors",
                      on
                        ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-100"
                        : "border-white/[0.07] text-[var(--app-text-faint)] line-through decoration-white/20 hover:text-[var(--app-text-dim)]",
                    )}
                  >
                    <span className="max-w-32 truncate">{team.name}</span>
                    <span className="font-mono text-[10px] opacity-60">{team.count}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
