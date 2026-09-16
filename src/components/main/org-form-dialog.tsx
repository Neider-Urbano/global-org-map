"use client";

import { useState } from "react";
import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type {
  GeoResult,
  OrganizationDetail,
  OrganizationFormData,
} from "@/types";
import { ORG_STATUSES } from "@/constants";
import {
  useCreateOrganization,
  useUpdateOrganization,
} from "@/hooks/use-organizations";
import SocialNetworksEditor from "@/components/shared/social-networks-editor";

const LocationPicker = dynamic(
  () => import("@/components/map/location-picker"),
  { ssr: false },
);

export interface OrgFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  org?: OrganizationDetail | null;
  onCreated?: (org: OrganizationDetail) => void;
}

const emptyForm = (): OrganizationFormData => ({
  name: "",
  logo: null,
  description: null,
  country: "",
  countryCode: "",
  state: null,
  city: "",
  address: "",
  latitude: 0,
  longitude: 0,
  website: null,
  email: null,
  phone: null,
  status: "ACTIVE",
  employees: 0,
  foundedAt: null,
  socialNetworks: [],
});

export default function OrgFormDialog({
  open,
  onOpenChange,
  org,
  onCreated,
}: OrgFormDialogProps) {
  const [form, setForm] = useState<OrganizationFormData>(emptyForm());
  const create = useCreateOrganization();
  const update = useUpdateOrganization();
  const saving = create.isPending || update.isPending;
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  const [prev, setPrev] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const nextId = org?.id ?? null;
  if (prev.open !== open || prev.id !== nextId) {
    setPrev({ open, id: nextId });
    if (open && org) {
      setForm({
        name: org.name,
        logo: org.logo,
        description: org.description,
        country: org.country,
        countryCode: org.countryCode,
        state: org.state,
        city: org.city,
        address: org.address ?? "",
        latitude: org.latitude,
        longitude: org.longitude,
        website: org.website,
        email: org.email,
        phone: org.phone,
        status: org.status,
        employees: org.employees ?? 0,
        foundedAt: org.foundedAt,
        socialNetworks: org.socialNetworks ?? [],
      });
      setCoords({ lat: org.latitude, lng: org.longitude });
    } else if (open) {
      setForm(emptyForm());
      setCoords(null);
    }
  }

  const set = <K extends keyof OrganizationFormData>(
    key: K,
    value: OrganizationFormData[K],
  ) => setForm((f) => ({ ...f, [key]: value }));

  const onPlace = (place: GeoResult | null) => {
    if (!place) {
      setCoords(null);
      return;
    }
    setCoords({ lat: place.lat, lng: place.lng });
    setForm((f) => ({
      ...f,
      latitude: place.lat,
      longitude: place.lng,
      country: place.country || f.country,
      countryCode: place.countryCode || f.countryCode,
      state: place.state ?? f.state,
      city: place.city ?? f.city,
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("El nombre es obligatorio");
    if (form.latitude === 0 && form.longitude === 0)
      return toast.error("Elige las coordenadas en el mapa");

    const payload: OrganizationFormData = {
      ...form,
      name: form.name.trim(),
      employees: Number(form.employees) || 0,
    };

    try {
      if (org) {
        const updated = await update.mutateAsync({ id: org.id, data: payload });
        toast.success("Organización actualizada");
        onCreated?.(updated);
      } else {
        const created = await create.mutateAsync(payload);
        toast.success("Organización creada");
        onCreated?.(created);
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al guardar");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl glass-strong p-0 shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-[var(--app-text)]">
            <Building2 className="h-4 w-4 text-cyan-400" />
            {org ? "Editar organización" : "Nueva organización"}
          </DialogTitle>
        </div>

        <form onSubmit={submit} className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Nombre *" className="sm:col-span-2">
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="Ej: Grupo Andino Tech"
                className="input-dark"
              />
            </Field>

            <Field label="Logo (emoji o inicial)">
              <input
                value={form.logo ?? ""}
                onChange={(e) => set("logo", e.target.value || null)}
                placeholder="◈"
                maxLength={8}
                className="input-dark"
              />
            </Field>

            <Field label="Estado">
              <select
                value={form.status}
                onChange={(e) =>
                  set(
                    "status",
                    e.target.value as OrganizationFormData["status"],
                  )
                }
                className="input-dark"
              >
                {ORG_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="País">
              <input
                value={form.country}
                onChange={(e) => set("country", e.target.value)}
                placeholder="Ej: México"
                className="input-dark"
              />
            </Field>

            <Field label="Código de país">
              <input
                value={form.countryCode}
                onChange={(e) =>
                  set("countryCode", e.target.value.toUpperCase())
                }
                placeholder="MEX"
                maxLength={3}
                className="input-dark uppercase"
              />
            </Field>

            <Field label="Ciudad">
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                placeholder="Ej: Ciudad de México"
                className="input-dark"
              />
            </Field>

            <Field label="Estado/Provincia">
              <input
                value={form.state ?? ""}
                onChange={(e) => set("state", e.target.value || null)}
                placeholder="Ej: CDMX"
                className="input-dark"
              />
            </Field>

            <Field label="Dirección" className="sm:col-span-2">
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                placeholder="Av. Principal 123"
                className="input-dark"
              />
            </Field>

            <Field label="Colaboradores">
              <input
                type="number"
                min={0}
                value={form.employees}
                onChange={(e) => set("employees", Number(e.target.value))}
                className="input-dark"
              />
            </Field>

            <Field label="Año de fundación">
              <input
                type="date"
                value={form.foundedAt ?? ""}
                onChange={(e) => set("foundedAt", e.target.value || null)}
                className="input-dark"
              />
            </Field>

            <Field label="Sitio web">
              <input
                value={form.website ?? ""}
                onChange={(e) => set("website", e.target.value || null)}
                placeholder="https://…"
                className="input-dark"
              />
            </Field>

            <Field label="Email de contacto">
              <input
                type="email"
                value={form.email ?? ""}
                onChange={(e) => set("email", e.target.value || null)}
                placeholder="contacto@…"
                className="input-dark"
              />
            </Field>

            <Field label="Teléfono">
              <input
                value={form.phone ?? ""}
                onChange={(e) => set("phone", e.target.value || null)}
                placeholder="+52 55 …"
                className="input-dark"
              />
            </Field>

            <Field label="Descripción" className="sm:col-span-2">
              <textarea
                value={form.description ?? ""}
                onChange={(e) => set("description", e.target.value || null)}
                placeholder="Breve descripción de la organización"
                rows={2}
                className="input-dark resize-none"
              />
            </Field>

            <Field label="Redes sociales" className="sm:col-span-2">
              <SocialNetworksEditor
                value={form.socialNetworks}
                onChange={(socialNetworks) => set("socialNetworks", socialNetworks)}
              />
            </Field>
          </div>

          <Field label="Ubicación en el mapa">
            <LocationPicker value={coords} onResult={onPlace} compact />
          </Field>

          <div className="flex justify-end gap-2 border-t border-[var(--app-border)] pt-4">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg px-4 py-2 text-sm text-[var(--app-text-dim)] hover:bg-[var(--app-tint-2)] hover:text-[var(--app-text)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500/30 to-violet-500/30 border border-cyan-400/40 px-5 py-2 text-sm font-semibold text-cyan-200 transition-all hover:from-cyan-500/40 hover:to-violet-500/40 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {org ? "Guardar cambios" : "Crear organización"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-medium text-[var(--app-text-dim)]">
        {label}
      </span>
      {children}
    </label>
  );
}
