"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Code2,
  Edit3,
  Globe,
  Layers,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import BranchFormDialog from "@/components/organizations/branch-form-dialog";
import OrgFormDialog from "@/components/main/org-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  useDeleteBranch,
  useDeleteOrganization,
  useOrganization,
} from "@/hooks/use-organizations";
import { STATUS_LABEL } from "@/constants";
import type { BranchItem, OrganizationDetail } from "@/types";
import SocialNetworksList from "@/components/shared/social-networks-list";

const MapView = dynamic(() => import("@/components/map/MapView"), {
  ssr: false,
});

export default function OrganizationDetailView({ id }: { id: string }) {
  const router = useRouter();

  const { data: org, isLoading } = useOrganization(id);

  const [branchForm, setBranchForm] = useState<BranchItem | null | undefined>(
    undefined,
  );
  const [orgForm, setOrgForm] = useState<OrganizationDetail | null | undefined>(
    undefined,
  );
  const [deleteBranch, setDeleteBranch] = useState<BranchItem | null>(null);
  const [deleteOrg, setDeleteOrg] = useState(false);

  const delBranch = useDeleteBranch(id);
  const delOrg = useDeleteOrganization();

  if (isLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-cyan-400" />
          <p className="mt-3 text-sm text-[var(--app-text-faint)]">Cargando organización…</p>
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="grid min-h-[60vh] place-items-center px-4 text-center">
        <div>
          <Building2 className="mx-auto mb-3 h-10 w-10 text-[var(--app-text-faint)]" />
          <p className="text-lg font-semibold text-[var(--app-text)]">
            Organización no encontrada
          </p>
          <p className="mt-1 text-sm text-[var(--app-text-faint)]">
            Es posible que haya sido eliminada o que la URL sea incorrecta.
          </p>
          <Link
            href="/organizations"
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-200"
          >
            <ArrowLeft className="h-4 w-4" /> Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const activeBranches = org.branches.filter(
    (b) => b.status === "ACTIVE",
  ).length;
  const canManage = org.canManage;

  const confirmDeleteBranch = async () => {
    if (!deleteBranch) return;
    try {
      await delBranch.mutateAsync(deleteBranch.id);
      toast.success("Sucursal eliminada");
      setDeleteBranch(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  const confirmDeleteOrg = async () => {
    try {
      await delOrg.mutateAsync(org.id);
      toast.success("Organización eliminada");
      router.push("/organizations");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al eliminar");
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Back */}
      <Link
        href="/organizations"
        className="mb-5 inline-flex items-center gap-1.5 text-xs text-[var(--app-text-dim)] transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Volver a organizaciones
      </Link>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 place-items-center rounded-2xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-2xl shadow-[0_0_20px_rgba(34,211,238,0.25)]">
            {org.logo || "◈"}
          </span>
          <div>
            <h1 className="text-2xl font-bold text-[var(--app-text)]">{org.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--app-text-faint)]">
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                {org.city}
                {org.state ? `, ${org.state}` : ""} · {org.country}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  org.status === "ACTIVE"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-slate-500/20 text-[var(--app-text-dim)]"
                }`}
              >
                {STATUS_LABEL[org.status]}
              </span>
              {org.foundedAt && (
                <span className="flex items-center gap-1 text-xs">
                  <Calendar className="h-3.5 w-3.5" />
                  Fundada en {new Date(org.foundedAt).getFullYear()}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/embed?org=${org.id}`}
            className="flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-3.5 py-2 text-xs font-medium text-violet-200 transition-all hover:bg-violet-500/20"
          >
            <Code2 className="h-3.5 w-3.5" /> Mapa embebible
          </Link>
          {canManage && (
            <>
              <button
                onClick={() => setOrgForm(org)}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] px-3.5 py-2 text-xs font-medium text-[var(--app-text-dim)] transition-all hover:bg-[var(--app-tint-4)]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Editar
              </button>
              <button
                onClick={() => setDeleteOrg(true)}
                className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition-all hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" /> Eliminar
              </button>
            </>
          )}
        </div>
      </div>

      {/* Map + info */}
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="overflow-hidden rounded-2xl glass-strong lg:col-span-3 z-1">
          <MapView
            height="320px"
            organizations={[org]}
            selected={org}
            interactive
          />
        </div>

        <div className="space-y-4 lg:col-span-2">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            <InfoStat
              icon={<Users className="h-4 w-4 text-cyan-400" />}
              label="Colaboradores"
              value={(org.employees ?? 0).toLocaleString("es")}
            />
            <InfoStat
              icon={<Layers className="h-4 w-4 text-violet-400" />}
              label="Sucursales"
              value={`${org.branchCount}`}
            />
            <InfoStat
              icon={<Building2 className="h-4 w-4 text-emerald-400" />}
              label="Activas"
              value={`${activeBranches}`}
            />
          </div>

          {/* Description */}
          {org.description && (
            <div className="rounded-2xl glass p-4">
              <p className="text-sm leading-relaxed text-[var(--app-text-dim)]">
                {org.description}
              </p>
            </div>
          )}

          {/* Contact */}
          <div className="rounded-2xl glass p-4">
            <h3 className="mb-3 text-[11px] font-semibold tracking-widest text-[var(--app-text-dim)] uppercase">
              Contacto
            </h3>
            <div className="space-y-2 text-sm text-[var(--app-text-dim)]">
              {org.website && (
                <a
                  href={org.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-cyan-300/90 hover:underline"
                >
                  <Globe className="h-4 w-4 text-cyan-400" /> {org.website}
                </a>
              )}
              {org.email && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-violet-400" /> {org.email}
                </div>
              )}
              {org.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-emerald-400" /> {org.phone}
                </div>
              )}
              {org.address && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-amber-400" /> {org.address}
                </div>
              )}
              {!org.website && !org.email && !org.phone && !org.address && (
                <p className="text-xs text-[var(--app-text-faint)]">
                  Sin información de contacto
                </p>
              )}
            </div>
          </div>

          {/* Social networks */}
          {org.socialNetworks.length > 0 && (
            <div className="rounded-2xl glass p-4">
              <SocialNetworksList items={org.socialNetworks} />
            </div>
          )}
        </div>
      </div>

      {/* Branches + related */}
      <div className="mt-6 grid gap-5 lg:grid-cols-5">
        {/* Branches */}
        <div className="overflow-hidden rounded-2xl glass-strong lg:col-span-3">
          <div className="flex items-center justify-between border-b border-[var(--app-border)] px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--app-text)]">
              <Layers className="h-4 w-4 text-violet-400" />
              Sucursales ({org.branches.length})
            </h2>
            {canManage && (
              <button
                onClick={() => setBranchForm(null)}
                className="flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-200 transition-all hover:bg-violet-500/25"
              >
                <Plus className="h-3.5 w-3.5" /> Agregar
              </button>
            )}
          </div>

          <div className="divide-y divide-white/5">
            {org.branches.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-[var(--app-text-faint)]">
                Aún no se han registrado sucursales
              </div>
            )}
            {org.branches.map((b) => (
              <div key={b.id} className="flex items-center gap-3 px-4 py-3">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    b.status === "ACTIVE"
                      ? "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]"
                      : "bg-slate-600"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[var(--app-text)]">
                      {b.name}
                    </span>
                    <span className="hidden rounded-full bg-[var(--app-tint-2)] px-1.5 py-px text-[10px] text-[var(--app-text-faint)] sm:inline">
                      {STATUS_LABEL[b.status]}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-[var(--app-text-faint)]">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {b.city}, {b.country}
                    </span>
                    {b.responsibleName && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" /> {b.responsibleName}
                        {b.responsibleRole ? ` · ${b.responsibleRole}` : ""}
                      </span>
                    )}
                    {b.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {b.phone}
                      </span>
                    )}
                  </div>
                </div>
                {canManage && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setBranchForm(b)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-tint-4)] hover:text-violet-300"
                      aria-label="Editar sucursal"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteBranch(b)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                      aria-label="Eliminar sucursal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Related orgs */}
        <div className="overflow-hidden rounded-2xl glass-strong lg:col-span-2">
          <div className="border-b border-[var(--app-border)] px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--app-text)]">
              <Building2 className="h-4 w-4 text-cyan-400" />
              Organizaciones relacionadas
            </h2>
          </div>
          <div className="divide-y divide-white/5">
            {org.related.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-[var(--app-text-faint)]">
                Sin relaciones registradas
              </div>
            )}
            {org.related.map((r) => (
              <Link
                key={r.id}
                href={`/organizations/${r.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--app-tint-2)]"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] text-base">
                  {r.logo || "◈"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-[var(--app-text)]">
                    {r.name}
                  </div>
                  <div className="truncate text-[11px] text-[var(--app-text-faint)]">
                    {r.city}, {r.country}
                  </div>
                </div>
                <span
                  className={`h-2 w-2 rounded-full ${
                    r.status === "ACTIVE"
                      ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                      : "bg-slate-600"
                  }`}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <BranchFormDialog
        open={branchForm !== undefined}
        onOpenChange={(o) => {
          if (!o) setBranchForm(undefined);
        }}
        orgId={org.id}
        branch={branchForm === undefined ? null : branchForm}
      />

      <OrgFormDialog
        open={orgForm !== undefined}
        onOpenChange={(o) => {
          if (!o) setOrgForm(undefined);
        }}
        org={orgForm === undefined ? null : orgForm}
      />

      <ConfirmDialog
        open={!!deleteBranch}
        title="Eliminar sucursal"
        description={
          deleteBranch
            ? `¿Seguro que deseas eliminar la sucursal “${deleteBranch.name}”?`
            : ""
        }
        confirmLabel="Eliminar"
        destructive
        onConfirm={confirmDeleteBranch}
        onCancel={() => setDeleteBranch(null)}
      />

      <ConfirmDialog
        open={deleteOrg}
        title="Eliminar organización"
        description={`¿Seguro que deseas eliminar “${org.name}”? Se eliminarán sus ${org.branches.length} sucursales. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={delOrg.isPending}
        onConfirm={confirmDeleteOrg}
        onCancel={() => setDeleteOrg(false)}
      />
    </div>
  );
}

function InfoStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl glass p-4 text-center">
      <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--app-tint-2)]">
        {icon}
      </div>
      <div className="text-xl leading-tight font-bold text-[var(--app-text)]">
        {value}
      </div>
      <div className="text-[11px] text-[var(--app-text-faint)]">{label}</div>
    </div>
  );
}
