"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  ChevronDown,
  Layers,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { OrganizationListItem } from "@/types";
import { STATUS_LABEL } from "@/constants";
import { useAuth } from "@/components/providers";
export interface OrgSidebarProps {
  organizations: OrganizationListItem[];
  selectedId: string | null;
  loading?: boolean;
  total?: number;
  onSelect: (id: string) => void;
  onCreate?: () => void;
}

export default function OrgSidebar({
  organizations,
  selectedId,
  loading,
  total,
  onSelect,
  onCreate,
}: OrgSidebarProps) {
  const { user } = useAuth();
  const canCreate = !!user;
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let list = organizations;
    if (status !== "ALL") list = list.filter((o) => o.status === status);
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.name.toLowerCase().includes(s) ||
          o.city.toLowerCase().includes(s) ||
          o.country.toLowerCase().includes(s) ||
          o.countryCode.toLowerCase().includes(s),
      );
    }
    return list;
  }, [organizations, q, status]);

  const activeCount = organizations.filter((o) => o.status === "ACTIVE").length;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl glass-strong shadow-xl shadow-black/40">
      {/* Header */}
      <div className="border-b border-white/5 p-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-100">
              <Building2 className="h-4 w-4 text-cyan-400" />
              Organizaciones
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {total ?? organizations.length} registradas · {activeCount} activas
            </p>
          </div>
          {canCreate && (
            <button
              onClick={onCreate}
              className="grid h-8 w-8 place-items-center rounded-lg border border-cyan-400/40 bg-cyan-500/15 text-cyan-300 transition-all hover:bg-cyan-500/25 hover:shadow-[0_0_14px_rgba(34,211,238,0.35)]"
              aria-label="Nueva organización"
              title="Nueva organización"
            >
              <Plus className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filtrar por nombre, ciudad, país…"
            className="w-full rounded-lg glass px-8 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
          />
        </div>

        {/* Filter row */}
        <div className="mt-2 flex items-center gap-1.5">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-400 hover:text-slate-200"
          >
            <SlidersHorizontal className="h-3 w-3" /> Filtros
            <ChevronDown className={`h-3 w-3 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
          </button>
          <div className="ml-auto flex items-center gap-1">
            {(["ALL", "ACTIVE", "INACTIVE"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-md px-2 py-1 text-[10px] font-medium tracking-wide uppercase transition-colors ${
                  status === s
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/30"
                    : "text-slate-500 hover:text-slate-300 border border-transparent"
                }`}
              >
                {s === "ALL" ? "Todas" : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading && (
          <div className="space-y-2 p-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="px-4 py-10 text-center">
            <Layers className="mx-auto mb-2 h-6 w-6 text-slate-600" />
            <p className="text-sm text-slate-500">No se encontraron organizaciones</p>
          </div>
        )}

        <div className="space-y-1.5">
          {filtered.map((org) => {
            const active = selectedId === org.id;
            return (
              <button
                key={org.id}
                onClick={() => onSelect(org.id)}
                className={`w-full rounded-xl border p-2.5 text-left transition-all ${
                  active
                    ? "border-cyan-400/50 bg-cyan-500/10 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                    : "border-transparent bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/10"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-gradient-to-br from-slate-800 to-slate-900 text-base">
                    {org.logo || "◈"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[13px] font-semibold text-slate-100">
                        {org.name}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="truncate">
                        {org.city}, {org.country}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                      <span className="flex items-center gap-0.5">
                        <Layers className="h-3 w-3" />
                        {org.branchCount} {org.branchCount === 1 ? "sucursal" : "sucursales"}
                      </span>
                      <span
                        className={`rounded-full px-1.5 py-px font-semibold ${
                          org.status === "ACTIVE"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-slate-500/20 text-slate-400"
                        }`}
                      >
                        {STATUS_LABEL[org.status]}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
