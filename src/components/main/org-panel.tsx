"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Globe,
  Layers,
  Mail,
  MapPin,
  Phone,
  Pencil,
  User,
  Users,
  X,
} from "lucide-react";
import type { OrganizationDetail } from "@/types";
import { STATUS_LABEL } from "@/constants";
import SocialNetworksList from "@/components/shared/social-networks-list";

export interface OrgPanelProps {
  org: OrganizationDetail;
  onClose: () => void;
  onEdit?: () => void;
}

export default function OrgPanel({ org, onClose, onEdit }: OrgPanelProps) {
  const canEdit = org.canManage;
  const activeBranches = org.branches.filter((b) => b.status === "ACTIVE").length;

  return (
    <motion.aside
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60 }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
      className="pointer-events-auto absolute top-20 right-4 bottom-4 z-[600] flex w-[22rem] flex-col overflow-hidden rounded-2xl glass-strong shadow-xl shadow-black/50"
    >
      {/* Header */}
      <div className="relative overflow-hidden border-b border-[var(--app-border)] p-4">
        <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-xl shadow-[0_0_16px_rgba(34,211,238,0.25)]">
              {org.logo || "◈"}
            </span>
            <div>
              <h2 className="max-w-[13rem] truncate text-base leading-tight font-bold text-[var(--app-text)]">
                {org.name}
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--app-text-dim)]">
                <MapPin className="h-3 w-3 text-cyan-400" />
                {org.city}
                {org.state ? `, ${org.state}` : ""} · {org.country}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {canEdit && onEdit && (
              <button
                onClick={onEdit}
                className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-tint-4)] hover:text-cyan-300"
                aria-label="Editar"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-[var(--app-tint-4)] hover:text-rose-300"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="mt-3 flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              org.status === "ACTIVE"
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-slate-500/20 text-[var(--app-text-dim)]"
            }`}
          >
            {STATUS_LABEL[org.status]}
          </span>
          {org.foundedAt && (
            <span className="flex items-center gap-1 text-[11px] text-[var(--app-text-faint)]">
              <Calendar className="h-3 w-3" />
              Fundada {new Date(org.foundedAt).getFullYear()}
            </span>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-4">
        {org.description && (
          <p className="mb-4 text-[13px] leading-relaxed text-[var(--app-text-dim)]">
            {org.description}
          </p>
        )}

        {/* Stats */}
        <div className="mb-4 grid grid-cols-3 gap-2">
          <Stat icon={<Users className="h-3.5 w-3.5 text-cyan-400" />} label="Colaboradores" value={(org.employees ?? 0).toLocaleString("es")} />
          <Stat icon={<Layers className="h-3.5 w-3.5 text-violet-400" />} label="Sucursales" value={`${org.branchCount}`} />
          <Stat icon={<Building2 className="h-3.5 w-3.5 text-emerald-400" />} label="Activas" value={`${activeBranches}`} />
        </div>

        {/* Contact */}
        <ContactSection org={org} />

        {/* Social networks */}
        {org.socialNetworks.length > 0 && (
          <div className="mt-4">
            <SocialNetworksList items={org.socialNetworks} />
          </div>
        )}

        {/* Branches */}
        {org.branches.length > 0 && (
          <div className="mt-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-widest text-[var(--app-text-dim)] uppercase">
              <Layers className="h-3.5 w-3.5 text-cyan-400" />
              Sucursales ({org.branches.length})
            </h3>
            <div className="space-y-1.5">
              {org.branches.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-tint-1)] p-2.5 transition-colors hover:border-[var(--app-border)]"
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      b.status === "ACTIVE"
                        ? "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]"
                        : "bg-slate-600"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-medium text-[var(--app-text)]">
                      {b.name}
                    </div>
                    <div className="truncate text-[11px] text-[var(--app-text-faint)]">
                      {b.city}
                      {b.country !== org.country ? `, ${b.country}` : ""}
                    </div>
                  </div>
                  {b.responsibleName && (
                    <div className="flex items-center gap-1 text-[10px] text-[var(--app-text-faint)]">
                      <User className="h-3 w-3" />
                      {b.responsibleName.split(" ")[0]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[var(--app-border)] p-3">
        <Link
          href={`/organizations/${org.id}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/25 to-violet-500/25 border border-cyan-400/40 py-2.5 text-sm font-semibold text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.2)] transition-all hover:from-cyan-500/35 hover:to-violet-500/35"
        >
          Ver detalle completo <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.aside>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-tint-1)] p-2.5 text-center">
      <div className="mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--app-tint-2)]">
        {icon}
      </div>
      <div className="text-base leading-tight font-bold text-[var(--app-text)]">{value}</div>
      <div className="text-[10px] text-[var(--app-text-faint)]">{label}</div>
    </div>
  );
}

function ContactSection({ org }: { org: OrganizationDetail }) {
  const items: { icon: React.ReactNode; text: string | null; href?: string }[] = [
    { icon: <Globe className="h-3.5 w-3.5 text-cyan-400" />, text: org.website, href: org.website ?? undefined },
    { icon: <Mail className="h-3.5 w-3.5 text-violet-400" />, text: org.email },
    { icon: <Phone className="h-3.5 w-3.5 text-emerald-400" />, text: org.phone },
    { icon: <MapPin className="h-3.5 w-3.5 text-amber-400" />, text: org.address },
  ].filter((i) => i.text);

  if (items.length === 0) return null;

  return (
    <div className="mb-2 space-y-1.5">
      {items.map((i, idx) => (
        <div key={idx} className="flex items-center gap-2.5 text-[12px] text-[var(--app-text-dim)]">
          {i.icon}
          {i.href ? (
            <a
              href={i.href}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate text-cyan-300/90 hover:text-cyan-200 hover:underline"
            >
              {i.text}
            </a>
          ) : (
            <span className="truncate">{i.text}</span>
          )}
        </div>
      ))}
    </div>
  );
}
