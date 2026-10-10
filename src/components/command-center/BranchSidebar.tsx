"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Area, AreaChart, PolarAngleAxis, RadialBar, RadialBarChart } from "recharts";
import { Building2, ChevronLeft, Link2, MapPin, PanelLeftOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActivityPoint, Site } from "@/components/command-center/types";

export const SIDEBAR_WIDTH = 340;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export interface BranchSidebarProps {
  sites: Site[];
  isLoading?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: string | null;
  onSelect: (site: Site) => void;
  title?: string;
  subtitle?: string;
}

export default function BranchSidebar({
  sites,
  isLoading = false,
  open,
  onOpenChange,
  selectedId,
  onSelect,
  title = "Sedes globales",
  subtitle,
}: BranchSidebarProps) {
  const activeCount = useMemo(() => sites.filter((s) => s.status === "ACTIVE").length, [sites]);

  return (
    <>
      <motion.aside
        aria-label={title}
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{ x: open ? 0 : -(SIDEBAR_WIDTH + 24) }}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        style={{ width: SIDEBAR_WIDTH }}
        className="glass-strong absolute inset-y-3 left-3 z-[700] flex flex-col overflow-hidden rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-4 pt-4 pb-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--app-text-faint)] uppercase">
              Red operativa
            </p>
            <h2 className="mt-0.5 truncate font-heading text-[15px] font-semibold text-[var(--app-text)]">
              {title}
            </h2>
            {subtitle && <p className="truncate text-[11.5px] text-[var(--app-text-faint)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="grid size-7 shrink-0 place-items-center rounded-lg border border-white/[0.06] text-[var(--app-text-faint)] transition-colors hover:border-white/15 hover:text-[var(--app-text)] active:scale-95"
            aria-label="Contraer panel"
          >
            <ChevronLeft className="size-4" />
          </button>
        </header>

        <div className="grid grid-cols-3 border-b border-white/[0.06] text-center">
          <Stat label="Total" value={sites.length} />
          <Stat label="Activas" value={activeCount} accent />
          <Stat label="Inactivas" value={sites.length - activeCount} />
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <SkeletonList />
          ) : sites.length === 0 ? (
            <p className="px-3 py-10 text-center text-[13px] text-[var(--app-text-faint)]">
              No hay sedes registradas todavía.
            </p>
          ) : (
            <motion.ul
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.035 } } }}
              className="space-y-1"
            >
              {sites.map((site) => (
                <SiteRow
                  key={site.id}
                  site={site}
                  selected={site.id === selectedId}
                  onSelect={() => onSelect(site)}
                />
              ))}
            </motion.ul>
          )}
        </div>
      </motion.aside>

      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            onClick={() => onOpenChange(true)}
            className="glass-strong absolute top-[4.25rem] left-4 z-[700] flex h-10 items-center gap-2 rounded-xl px-3 text-[13px] text-[var(--app-text-dim)] hover:text-[var(--app-text)] active:scale-[0.97]"
            aria-label="Mostrar panel de sedes"
          >
            <PanelLeftOpen className="size-4" />
            <span className="font-mono text-[11px] tabular-nums">{sites.length}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

/** Ancho que el sidebar ocupa sobre el mapa, para desplazar los controles flotantes. */
export function sidebarInset(open: boolean) {
  return open ? SIDEBAR_WIDTH + 12 : 0;
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="border-r border-white/[0.06] px-2 py-2.5 last:border-r-0">
      <div
        className={cn(
          "font-heading text-lg leading-none font-semibold tabular-nums",
          accent ? "text-cyan-300" : "text-[var(--app-text)]",
        )}
      >
        {value}
      </div>
      <div className="mt-1 font-mono text-[9.5px] tracking-[0.14em] text-[var(--app-text-faint)] uppercase">
        {label}
      </div>
    </div>
  );
}

function SiteRow({
  site,
  selected,
  onSelect,
}: {
  site: Site;
  selected: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const active = site.status === "ACTIVE";

  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, x: -8 },
        show: { opacity: 1, x: 0, transition: { duration: 0.35, ease: EASE_OUT } },
      }}
    >
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-current={selected || undefined}
        className="group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40"
      >
        <span className="absolute inset-0 rounded-xl bg-white/[0.035] opacity-0 ring-1 ring-white/[0.06] transition-opacity duration-150 group-hover:opacity-100" />
        {selected && (
          <motion.span
            layoutId="orb-row-selected"
            className="absolute inset-0 rounded-xl bg-cyan-400/[0.08] ring-1 ring-cyan-400/25"
            transition={{ type: "spring", stiffness: 480, damping: 38 }}
          />
        )}

        <span className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-black/20">
          {site.logo && site.kind === "hq" ? (
            <span className="text-base leading-none">{site.logo}</span>
          ) : site.kind === "hq" ? (
            <Building2 className="size-4 text-cyan-300" />
          ) : (
            <MapPin className="size-4 text-violet-300" />
          )}
          <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
            {active && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/70 [animation-duration:2s]" />
            )}
            <span
              className={cn(
                "relative inline-flex size-2.5 rounded-full border-2 border-[#0d1424]",
                active ? "bg-emerald-400" : "bg-slate-500",
              )}
            />
          </span>
        </span>

        <span className="relative min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-[var(--app-text)]">{site.name}</span>
          <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11px] text-[var(--app-text-faint)]">
            {site.city}, {site.country}
            <span className="inline-flex items-center gap-0.5 font-mono text-[10px]">
              · <Link2 className="size-2.5" />
              {site.linkedCount}
            </span>
          </span>
        </span>

        <span className="relative shrink-0">
          {site.activity && site.activity.length > 1 ? (
            <Sparkline data={site.activity} active={active} />
          ) : (
            <CompletenessRing value={site.completeness} highlighted={hovered || selected} />
          )}
        </span>
      </button>
    </motion.li>
  );
}

function CompletenessRing({ value, highlighted }: { value: number; highlighted: boolean }) {
  const color = value >= 80 ? "#34d399" : value >= 40 ? "#22d3ee" : "#f59e0b";
  return (
    <span className="relative grid size-9 place-items-center" title={`Ficha completa al ${value}%`}>
      <span className="absolute inset-0">
        <RadialBarChart
          width={36}
          height={36}
          innerRadius={13}
          outerRadius={17}
          startAngle={90}
          endAngle={-270}
          data={[{ value }]}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} axisLine={false} />
          <RadialBar
            dataKey="value"
            cornerRadius={4}
            fill={color}
            background={{ fill: "rgb(255 255 255 / 0.06)" }}
            isAnimationActive={highlighted}
            animationDuration={500}
          />
        </RadialBarChart>
      </span>
      <span className="relative font-mono text-[9px] text-[var(--app-text-dim)] tabular-nums">{value}</span>
    </span>
  );
}

function Sparkline({ data, active }: { data: ActivityPoint[]; active: boolean }) {
  const stroke = active ? "#22d3ee" : "#64748b";
  const gradientId = `spark-${active ? "on" : "off"}`;
  return (
    <AreaChart width={64} height={28} data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={0.35} />
          <stop offset="100%" stopColor={stroke} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area
        type="monotone"
        dataKey="value"
        stroke={stroke}
        strokeWidth={1.5}
        fill={`url(#${gradientId})`}
        isAnimationActive={false}
        dot={false}
      />
    </AreaChart>
  );
}

function SkeletonList() {
  return (
    <ul className="space-y-1">
      {Array.from({ length: 7 }, (_, i) => (
        <li key={i} className="flex items-center gap-3 px-2.5 py-2.5">
          <span className="size-9 animate-pulse rounded-lg bg-white/[0.05]" />
          <span className="flex-1 space-y-1.5">
            <span className="block h-3 w-2/3 animate-pulse rounded bg-white/[0.06]" />
            <span className="block h-2.5 w-1/2 animate-pulse rounded bg-white/[0.04]" />
          </span>
        </li>
      ))}
    </ul>
  );
}
