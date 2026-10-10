"use client";

import { Fragment, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Eye, Lock, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export const PERMISSION_GROUPS = [
  {
    label: "Mapa",
    items: [
      { key: "map.view", label: "Ver mapa en vivo" },
      { key: "map.embed", label: "Generar mapas embebibles" },
    ],
  },
  {
    label: "Organizaciones",
    items: [
      { key: "org.create", label: "Crear organizaciones" },
      { key: "org.update", label: "Editar organizaciones" },
      { key: "org.delete", label: "Eliminar organizaciones" },
    ],
  },
  {
    label: "Sedes y sucursales",
    items: [
      { key: "branch.create", label: "Crear sucursales" },
      { key: "branch.update", label: "Editar sucursales" },
      { key: "branch.delete", label: "Eliminar sucursales" },
    ],
  },
  {
    label: "Administración",
    items: [
      { key: "users.manage", label: "Gestionar usuarios" },
      { key: "roles.manage", label: "Gestionar roles y permisos" },
    ],
  },
] as const;

export type PermissionKey = (typeof PERMISSION_GROUPS)[number]["items"][number]["key"];
export type Scope = "global" | "own";

export interface RoleConfig {
  enabled: boolean;
  scope: Scope;
  permissions: Record<PermissionKey, boolean>;
}

export type PermissionMatrix = Record<Role, RoleConfig>;

const ROLES: { key: Role; label: string; icon: typeof ShieldCheck; tone: string }[] = [
  { key: "ADMIN", label: "Administrador", icon: ShieldCheck, tone: "text-cyan-300" },
  { key: "EDITOR", label: "Coordinador", icon: Users, tone: "text-violet-300" },
  { key: "VIEWER", label: "Visualizador", icon: Eye, tone: "text-slate-300" },
];

const ALL_KEYS = PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => i.key)) as PermissionKey[];

/** Permisos que nunca se pueden quitar: evita que la organización quede sin administrador. */
const LOCKED: Partial<Record<Role, PermissionKey[]>> = {
  ADMIN: ["roles.manage", "users.manage"],
};

const isLocked = (role: Role, key: PermissionKey) => LOCKED[role]?.includes(key) ?? false;

const SCOPE_LABEL: Record<Scope, string> = {
  global: "Global",
  own: "Sus organizaciones",
};

function grant(keys: PermissionKey[]): Record<PermissionKey, boolean> {
  return Object.fromEntries(ALL_KEYS.map((k) => [k, keys.includes(k)])) as Record<PermissionKey, boolean>;
}

export const DEFAULT_PERMISSION_MATRIX: PermissionMatrix = {
  ADMIN: { enabled: true, scope: "global", permissions: grant(ALL_KEYS) },
  EDITOR: {
    enabled: true,
    scope: "own",
    permissions: grant(["map.view", "map.embed", "org.update", "branch.create", "branch.update"]),
  },
  VIEWER: { enabled: true, scope: "own", permissions: grant(["map.view"]) },
};

export interface RolesPermissionsManagerProps {
  initialValue?: PermissionMatrix;
  /** Persiste la matriz (p. ej. una mutación de React Query). Si lanza, se muestra el error. */
  onSave?: (matrix: PermissionMatrix) => Promise<void> | void;
  readOnly?: boolean;
  className?: string;
}

export default function RolesPermissionsManager({
  initialValue = DEFAULT_PERMISSION_MATRIX,
  onSave,
  readOnly = false,
  className,
}: RolesPermissionsManagerProps) {
  const [saved, setSaved] = useState(initialValue);
  const [draft, setDraft] = useState(initialValue);
  const [saving, setSaving] = useState(false);

  const changes = useMemo(() => countChanges(saved, draft), [saved, draft]);

  const updateRole = (role: Role, patch: (cfg: RoleConfig) => RoleConfig) =>
    setDraft((d) => ({ ...d, [role]: patch(d[role]) }));

  const setPermission = (role: Role, key: PermissionKey, value: boolean) => {
    if (isLocked(role, key)) return;
    updateRole(role, (cfg) => ({ ...cfg, permissions: { ...cfg.permissions, [key]: value } }));
  };

  const setGroup = (role: Role, keys: readonly PermissionKey[], value: boolean) =>
    updateRole(role, (cfg) => {
      const permissions = { ...cfg.permissions };
      for (const k of keys) if (!isLocked(role, k)) permissions[k] = value;
      return { ...cfg, permissions };
    });

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave?.(draft);
      setSaved(draft);
      toast.success("Permisos actualizados", {
        description: `${changes} ${changes === 1 ? "cambio aplicado" : "cambios aplicados"}.`,
      });
    } catch (err) {
      toast.error("No se pudieron guardar los permisos", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={cn("glass-strong relative overflow-hidden rounded-2xl", className)}>
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--app-text-faint)] uppercase">
            Control de acceso
          </p>
          <h2 className="mt-0.5 font-heading text-base font-semibold text-[var(--app-text)]">
            Roles y permisos
          </h2>
        </div>
        <p className="max-w-xs text-[11.5px] text-[var(--app-text-faint)]">
          Los permisos marcados con <Lock className="inline size-3 -translate-y-px" /> están protegidos
          para que siempre exista un administrador.
        </p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-[13px]">
          <thead>
            <tr className="border-b border-white/[0.06]">
              <th className="w-[38%] px-5 py-3 text-left align-bottom font-mono text-[10px] font-normal tracking-[0.14em] text-[var(--app-text-faint)] uppercase">
                Permiso
              </th>
              {ROLES.map(({ key, label, icon: Icon, tone }) => {
                const cfg = draft[key];
                return (
                  <th key={key} className="px-3 py-3 align-bottom font-normal">
                    <div className="flex flex-col items-center gap-2">
                      <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--app-text)]">
                        <Icon className={cn("size-3.5", tone)} />
                        {label}
                      </span>
                      <div className="flex items-center gap-2">
                        <Switch
                          size="sm"
                          checked={cfg.enabled}
                          disabled={readOnly || key === "ADMIN"}
                          onCheckedChange={(enabled) => updateRole(key, (c) => ({ ...c, enabled }))}
                          aria-label={`Habilitar rol ${label}`}
                        />
                        <Select
                          value={cfg.scope}
                          disabled={readOnly || !cfg.enabled}
                          onValueChange={(scope) =>
                            scope && updateRole(key, (c) => ({ ...c, scope: scope as Scope }))
                          }
                        >
                          <SelectTrigger size="sm" className="h-6 min-w-0 gap-1 px-2 text-[11px]" aria-label={`Alcance de ${label}`}>
                            <SelectValue>{(v: Scope) => SCOPE_LABEL[v]}</SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {(Object.keys(SCOPE_LABEL) as Scope[]).map((s) => (
                              <SelectItem key={s} value={s} className="text-[12px]">
                                {SCOPE_LABEL[s]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {PERMISSION_GROUPS.map((group) => {
              const keys = group.items.map((i) => i.key) as PermissionKey[];
              return (
                <Fragment key={group.label}>
                  <tr className="bg-white/[0.015]">
                    <td className="px-5 pt-4 pb-1.5 font-mono text-[10px] tracking-[0.14em] text-[var(--app-text-faint)] uppercase">
                      {group.label}
                    </td>
                    {ROLES.map(({ key, label }) => {
                      const on = keys.filter((k) => draft[key].permissions[k]).length;
                      const allLocked = keys.every((k) => isLocked(key, k));
                      return (
                        <td key={key} className="px-3 pt-4 pb-1.5 text-center">
                          <Checkbox
                            checked={on === keys.length}
                            indeterminate={on > 0 && on < keys.length}
                            disabled={readOnly || allLocked || !draft[key].enabled}
                            onCheckedChange={(v) => setGroup(key, keys, v)}
                            aria-label={`${group.label}: todos los permisos para ${label}`}
                            className="size-4 rounded-[4px] opacity-70"
                          />
                        </td>
                      );
                    })}
                  </tr>
                  {group.items.map((perm) => (
                    <tr
                      key={perm.key}
                      className="group/row border-b border-white/[0.04] transition-colors last:border-0 hover:bg-cyan-400/[0.025]"
                    >
                      <td className="px-5 py-2.5 text-[var(--app-text-dim)] transition-colors group-hover/row:text-[var(--app-text)]">
                        {perm.label}
                        <span className="ml-2 font-mono text-[10px] text-[var(--app-text-faint)] opacity-0 transition-opacity group-hover/row:opacity-100">
                          {perm.key}
                        </span>
                      </td>
                      {ROLES.map(({ key, label }) => {
                        const locked = isLocked(key, perm.key);
                        const dirty = draft[key].permissions[perm.key] !== saved[key].permissions[perm.key];
                        return (
                          <td key={key} className="relative px-3 py-2.5 text-center">
                            <span className="relative inline-grid place-items-center">
                              <Checkbox
                                checked={draft[key].permissions[perm.key]}
                                disabled={readOnly || locked || !draft[key].enabled}
                                onCheckedChange={(v) => setPermission(key, perm.key, v)}
                                aria-label={`${perm.label} — ${label}`}
                              />
                              {locked && (
                                <Lock className="absolute -right-3.5 size-2.5 text-[var(--app-text-faint)]" />
                              )}
                              <AnimatePresence>
                                {dirty && (
                                  <motion.span
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0, opacity: 0 }}
                                    className="absolute -top-1 -right-1 size-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgb(251_191_36/0.8)]"
                                  />
                                )}
                              </AnimatePresence>
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {changes > 0 && !readOnly && (
          <motion.div
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-white/[0.08] bg-[var(--glass-strong-bg)] px-5 py-3 backdrop-blur-xl"
          >
            <span className="flex items-center gap-2 text-[12.5px] text-[var(--app-text-dim)]">
              <span className="size-1.5 rounded-full bg-amber-400" />
              <span className="tabular-nums">{changes}</span>{" "}
              {changes === 1 ? "cambio sin guardar" : "cambios sin guardar"}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setDraft(saved)} disabled={saving}>
                Descartar
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving}>
                {saving ? "Guardando…" : "Guardar cambios"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function countChanges(a: PermissionMatrix, b: PermissionMatrix): number {
  let n = 0;
  for (const { key } of ROLES) {
    if (a[key].enabled !== b[key].enabled) n++;
    if (a[key].scope !== b[key].scope) n++;
    for (const k of ALL_KEYS) if (a[key].permissions[k] !== b[key].permissions[k]) n++;
  }
  return n;
}
