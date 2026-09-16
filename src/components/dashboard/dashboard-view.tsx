"use client";

import Link from "next/link";
import {
  Activity,
  Building2,
  Globe,
  Landmark,
  Layers,
  Loader2,
  MapPin,
  Network,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStats } from "@/hooks/use-search";
import { STATUS_LABEL } from "@/constants";

const COLORS = ["#22d3ee", "#a78bfa", "#34d399", "#fbbf24", "#f472b6", "#818cf8", "#38bdf8", "#fb7185"];

export default function DashboardView() {
  const { data: stats, isLoading } = useStats();

  if (isLoading || !stats) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-400" />
          <p className="mt-3 text-sm text-[var(--app-text-faint)]">Calculando métricas globales…</p>
        </div>
      </div>
    );
  }

  const countryData = stats.byCountry.slice(0, 12).map((c) => ({
    name: c.country.length > 14 ? `${c.country.slice(0, 12)}…` : c.country,
    full: c.country,
    count: c.count,
  }));

  const continentData = stats.byContinent.map((c) => ({
    name: c.continent,
    value: c.count,
  }));

  const statusData = stats.byStatus.map((s) => ({
    name: STATUS_LABEL[s.status] ?? s.status,
    value: s.count,
    status: s.status,
  }));

  const cityData = stats.byCity.slice(0, 8).map((c) => ({
    name: c.city,
    count: c.count,
  }));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--app-text)]">
          <Activity className="h-6 w-6 text-cyan-400" />
          Dashboard global
        </h1>
        <p className="mt-1 text-sm text-[var(--app-text-faint)]">
          Visión general de todas las organizaciones y sucursales monitoreadas
        </p>
      </div>

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi icon={<Building2 className="h-4 w-4 text-cyan-400" />} label="Organizaciones" value={stats.totalOrganizations} />
        <Kpi icon={<Layers className="h-4 w-4 text-violet-400" />} label="Sucursales" value={stats.totalBranches} />
        <Kpi icon={<TrendingUp className="h-4 w-4 text-emerald-400" />} label="Activas" value={stats.activeOrganizations} />
        <Kpi icon={<Users className="h-4 w-4 text-amber-400" />} label="Colaboradores" value={stats.totalEmployees.toLocaleString("es")} />
        <Kpi icon={<Globe className="h-4 w-4 text-rose-400" />} label="Países" value={stats.totalCountries} />
        <Kpi icon={<Landmark className="h-4 w-4 text-sky-400" />} label="Ciudades" value={stats.totalCities} />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* By country */}
        <ChartCard title="Organizaciones por país" icon={<Globe className="h-4 w-4 text-cyan-400" />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  stroke="rgba(255,255,255,0.1)"
                />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.16 0.03 240 / 0.95)",
                    border: "1px solid oklch(0.5 0.09 215 / 0.5)",
                    borderRadius: 12,
                    color: "#e2e8f0",
                  }}
                  formatter={(value, _name, entry) => [
                    `${value} orgs`,
                    (entry?.payload as { full?: string })?.full ?? "País",
                  ]}
                />
                <Bar dataKey="count" fill="#22d3ee" radius={[0, 6, 6, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* By continent */}
        <ChartCard title="Distribución por continente" icon={<Network className="h-4 w-4 text-violet-400" />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={continentData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  stroke="rgba(0,0,0,0.4)"
                >
                  {continentData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.16 0.03 240 / 0.95)",
                    border: "1px solid oklch(0.5 0.09 215 / 0.5)",
                    borderRadius: 12,
                    color: "#e2e8f0",
                  }}
                  formatter={(value, name) => [`${value} orgs`, name]}
                />
                <Legend
                  wrapperStyle={{ color: "#94a3b8", fontSize: 11 }}
                  formatter={(value) => <span style={{ color: "#94a3b8" }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* By city */}
        <ChartCard title="Ciudades con más presencia" icon={<Landmark className="h-4 w-4 text-emerald-400" />}>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  stroke="rgba(255,255,255,0.1)"
                />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.16 0.03 240 / 0.95)",
                    border: "1px solid oklch(0.5 0.09 215 / 0.5)",
                    borderRadius: 12,
                    color: "#e2e8f0",
                  }}
                />
                <Bar dataKey="count" fill="#a78bfa" radius={[0, 6, 6, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Status donut */}
        <ChartCard title="Estado de organizaciones" icon={<Activity className="h-4 w-4 text-amber-400" />}>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="rgba(0,0,0,0.4)"
                >
                  {statusData.map((d) => (
                    <Cell
                      key={d.name}
                      fill={d.status === "ACTIVE" ? "#34d399" : "#64748b"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.16 0.03 240 / 0.95)",
                    border: "1px solid oklch(0.5 0.09 215 / 0.5)",
                    borderRadius: 12,
                    color: "#e2e8f0",
                  }}
                />
                <Legend
                  wrapperStyle={{ color: "#94a3b8", fontSize: 11 }}
                  formatter={(value) => <span style={{ color: "#94a3b8" }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Recent orgs */}
      <div className="mt-5 overflow-hidden rounded-2xl glass-strong">
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--app-text)]">
            <MapPin className="h-4 w-4 text-cyan-400" />
            Organizaciones recientes
          </h2>
          <Link href="/organizations" className="text-xs text-cyan-400 hover:text-cyan-300">
            Ver todas →
          </Link>
        </div>
        <div className="divide-y divide-white/5">
          {stats.recentOrganizations.map((o) => (
            <Link
              key={o.id}
              href={`/organizations/${o.id}`}
              className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--app-tint-2)]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] text-base">
                {o.logo || "◈"}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-[var(--app-text)]">{o.name}</div>
                <div className="truncate text-[11px] text-[var(--app-text-faint)]">
                  {o.city}, {o.country}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[var(--app-text-dim)]">{o.branchCount} suc.</div>
                <div className="text-[10px] text-[var(--app-text-faint)]">
                  {new Date(o.createdAt).toLocaleDateString("es", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl glass p-4">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--app-tint-2)]">
        {icon}
      </div>
      <div className="text-xl leading-tight font-bold text-[var(--app-text)]">{value}</div>
      <div className="mt-0.5 text-[11px] text-[var(--app-text-faint)]">{label}</div>
    </div>
  );
}

function ChartCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl glass-strong p-4">
      <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--app-text)]">
        {icon}
        {title}
      </h2>
      {children}
    </div>
  );
}
