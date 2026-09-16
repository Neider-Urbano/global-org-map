"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import OrgFormDialog from "@/components/main/org-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  useDeleteOrganization,
  useOrganizations,
} from "@/hooks/use-organizations";
import { useAuth } from "@/components/providers";
import { STATUS_LABEL } from "@/constants";
import { COUNTRIES } from "@/data/countries";
import type { OrgFilters, OrganizationDetail, OrganizationListItem } from "@/types";
import { apiGet } from "@/lib/client";

const SORTS: { value: OrgFilters["sortBy"]; label: string }[] = [
  { value: "createdAt", label: "Más recientes" },
  { value: "name", label: "Nombre" },
  { value: "employees", label: "Colaboradores" },
  { value: "branchCount", label: "N° sucursales" },
];

export default function OrganizationsView() {
  const { user } = useAuth();
  const canCreate = !!user;

  const [filters, setFilters] = useState<OrgFilters>({
    page: 1,
    pageSize: 10,
    sortBy: "createdAt",
    sortDir: "desc",
  });
  const [q, setQ] = useState("");
  const [formOrg, setFormOrg] = useState<OrganizationDetail | null | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<OrganizationListItem | null>(null);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, isFetching } = useOrganizations(filters);
  const deleteMutation = useDeleteOrganization();

  const countries = useMemo(
    () => [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const applySearch = (value: string) => {
    setQ(value);
    setFilters((f) => ({ ...f, q: value, page: 1 }));
  };

  const setPage = (page: number) => setFilters((f) => ({ ...f, page }));

  const openEdit = async (org: OrganizationListItem) => {
    try {
      const detail = await apiGet<OrganizationDetail>(`/api/organizations/${org.id}`);
      setFormOrg(detail);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No se pudo cargar la organización");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Organización eliminada");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const all = await apiGet<{ items: OrganizationListItem[] }>(
        "/api/organizations?pageSize=100&page=1",
      );
      const rows = all.items.map((o) => ({
        Nombre: o.name,
        Estado: STATUS_LABEL[o.status],
        Ciudad: o.city,
        País: o.country,
        "Código país": o.countryCode,
        Colaboradores: o.employees ?? 0,
        Sucursales: o.branchCount,
        "Latitud": o.latitude,
        "Longitud": o.longitude,
      }));
      const header = Object.keys(rows[0] ?? {});
      const csv = [
        header.join(";"),
        ...rows.map((r) =>
          header
            .map((h) => `"${String((r as Record<string, unknown>)[h] ?? "").replace(/"/g, '""')}"`)
            .join(";"),
        ),
      ].join("\r\n");

      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `organizaciones_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exportado");
    } catch {
      toast.error("Error al exportar");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="grid-bg relative min-h-screen bg-[var(--app-bg)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-[var(--app-text)]">
              <Building2 className="h-6 w-6 text-cyan-400" />
              Organizaciones
            </h1>
            <p className="mt-1 text-sm text-[var(--app-text-faint)]">
              {data?.total ?? "…"} organizaciones registradas en el monitoreo
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              disabled={exporting}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] px-3.5 py-2 text-xs font-medium text-[var(--app-text-dim)] transition-all hover:bg-[var(--app-tint-4)]"
            >
              {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Exportar CSV
            </button>
            {canCreate && (
              <button
                onClick={() => setFormOrg(null)}
                className="flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-all hover:bg-cyan-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Nueva
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl glass p-3">
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--app-text-faint)]" />
            <input
              value={q}
              onChange={(e) => applySearch(e.target.value)}
              placeholder="Buscar por nombre, ciudad, país…"
              className="w-full rounded-lg glass px-8 py-2 text-xs text-[var(--app-text)] placeholder:text-[var(--app-text-faint)] focus:border-cyan-400/50 focus:outline-none"
            />
          </div>

          <select
            value={filters.country ?? ""}
            onChange={(e) =>
              setFilters((f) => ({ ...f, country: e.target.value || undefined, page: 1 }))
            }
            className="input-dark max-w-44"
          >
            <option value="">Todos los países</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filters.status ?? ""}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                status: (e.target.value || undefined) as OrgFilters["status"],
                page: 1,
              }))
            }
            className="input-dark max-w-32"
          >
            <option value="">Todas</option>
            <option value="ACTIVE">Activas</option>
            <option value="INACTIVE">Inactivas</option>
          </select>

          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                sortBy: e.target.value as OrgFilters["sortBy"],
                page: 1,
              }))
            }
            className="input-dark max-w-36"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => setFilters((f) => ({ ...f, sortDir: f.sortDir === "asc" ? "desc" : "asc" }))}
            className="flex items-center gap-1 rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] px-3 py-2 text-xs text-[var(--app-text-dim)]"
            title="Invertir orden"
          >
            <Filter className="h-3.5 w-3.5" />
            {filters.sortDir === "asc" ? "Asc" : "Desc"}
          </button>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl glass-strong">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-[var(--app-border)] hover:bg-transparent">
                <TableHead className="text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Organización</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Ubicación</TableHead>
                <TableHead className="text-right text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Colaboradores</TableHead>
                <TableHead className="text-right text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Sucursales</TableHead>
                <TableHead className="text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Estado</TableHead>
                <TableHead className="text-right text-[11px] uppercase tracking-wider text-[var(--app-text-faint)]">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-[var(--app-text-dim)]">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-cyan-400" />
                    Cargando organizaciones…
                  </TableCell>
                </TableRow>
              )}
              {!isLoading && (data?.items.length ?? 0) === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-[var(--app-text-faint)]">
                    No hay organizaciones con los filtros actuales
                  </TableCell>
                </TableRow>
              )}
              {data?.items.map((org) => (
                <TableRow
                  key={org.id}
                  className={`border-b border-[var(--app-border)] ${isFetching ? "opacity-60" : ""}`}
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] text-base">
                        {org.logo || "◈"}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[var(--app-text)]">{org.name}</div>
                        <div className="text-[11px] text-[var(--app-text-faint)]">
                          {org.foundedAt
                            ? `Fundada ${new Date(org.foundedAt).getFullYear()}`
                            : "—"}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5 text-xs text-[var(--app-text-dim)]">
                      <MapPin className="h-3 w-3 text-cyan-400" />
                      <span className="max-w-40 truncate">
                        {org.city}, {org.country}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-sm text-[var(--app-text-dim)]">
                    {(org.employees ?? 0).toLocaleString("es")}
                  </TableCell>
                  <TableCell className="text-right text-sm text-[var(--app-text-dim)]">{org.branchCount}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        org.status === "ACTIVE"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-slate-500/20 text-[var(--app-text-dim)]"
                      }`}
                    >
                      {STATUS_LABEL[org.status]}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/organizations/${org.id}`}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-tint-4)] hover:text-cyan-300"
                        aria-label="Ver"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      {org.canManage && (
                        <>
                          <button
                            onClick={() => openEdit(org)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-tint-4)] hover:text-violet-300"
                            aria-label="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(org)}
                            className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[var(--app-border)] px-4 py-3">
              <span className="text-xs text-[var(--app-text-faint)]">
                Página {data.page} de {data.totalPages} · {data.total} resultados
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(data.page - 1)}
                  disabled={data.page <= 1}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--app-border)] text-[var(--app-text-dim)] disabled:opacity-30"
                  aria-label="Anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setPage(data.page + 1)}
                  disabled={data.page >= data.totalPages}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--app-border)] text-[var(--app-text-dim)] disabled:opacity-30"
                  aria-label="Siguiente"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <OrgFormDialog
        open={formOrg !== undefined}
        onOpenChange={(open) => {
          if (!open) setFormOrg(undefined);
        }}
        org={formOrg === undefined ? null : formOrg}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eliminar organización"
        description={
          deleteTarget
            ? `¿Seguro que deseas eliminar “${deleteTarget.name}”? Se eliminarán también sus sucursales. Esta acción no se puede deshacer.`
            : ""
        }
        confirmLabel="Eliminar"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
