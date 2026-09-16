"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  Check,
  Clipboard,
  Code2,
  Copy,
  Loader2,
  MapPin,
  Monitor,
} from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useOrganizations } from "@/hooks/use-organizations";
import type { OrganizationListItem } from "@/types";

function fallbackCopy(text: string): boolean {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  return ok;
}

export default function EmbedBuilder() {
  const searchParams = useSearchParams();
  const presetId = searchParams.get("org");
  const { data, isLoading } = useOrganizations({
    page: 1,
    pageSize: 100,
    sortBy: "name",
    sortDir: "asc",
  });
  const orgs = useMemo(() => data?.items ?? [], [data]);

  const [orgId, setOrgId] = useState<string | null>(presetId);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const codeRef = useRef<HTMLTextAreaElement>(null);

  const selected = useMemo(
    () => orgs.find((o) => o.id === orgId) ?? null,
    [orgs, orgId],
  );

  const origin = useMemo(
    () => (typeof window !== "undefined" ? window.location.origin : ""),
    [],
  );

  const iframeSrc = selected ? `${origin}/embed/map/${selected.id}` : "";

  const iframeCode = useMemo(() => {
    if (!selected) return "";
    return [
      "<iframe",
      `  src="${iframeSrc}"`,
      '  width="100%"',
      '  height="500"',
      '  frameborder="0"',
      "  allowfullscreen",
      "></iframe>",
    ].join("\n");
  }, [selected, iframeSrc]);

  const copyCode = async () => {
    if (!iframeCode) return;
    try {
      await navigator.clipboard.writeText(iframeCode);
      setCopied(true);
      toast.success("Código iframe copiado al portapapeles");
    } catch {
      if (fallbackCopy(iframeCode)) {
        setCopied(true);
        toast.success("Código iframe copiado al portapapeles");
      } else {
        codeRef.current?.select();
        toast.error("Selecciona el código manualmente");
      }
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const copyUrl = async () => {
    if (!iframeSrc) return;
    try {
      await navigator.clipboard.writeText(iframeSrc);
      setCopiedUrl(true);
      toast.success("URL copiada al portapapeles");
    } catch {
      if (fallbackCopy(iframeSrc)) {
        setCopiedUrl(true);
        toast.success("URL copiada al portapapeles");
      } else {
        toast.error("No se pudo copiar la URL");
      }
    }
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* Paso 1: Seleccionar empresa */}
      <section className="rounded-2xl glass-strong p-5">
        <StepTitle step="1" title="Selecciona la empresa" />
        {isLoading ? (
          <div className="flex items-center gap-2 py-6 text-sm text-[var(--app-text-faint)]">
            <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
            Cargando organizaciones…
          </div>
        ) : orgs.length === 0 ? (
          <div className="py-6 text-sm text-[var(--app-text-faint)]">
            No hay organizaciones registradas.
          </div>
        ) : (
          <>
            <Select value={orgId} onValueChange={(v) => setOrgId(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Elige una organización">
                  {(value: string | null) => {
                    const org = orgs.find((o) => o.id === value);
                    return org ? org.name : "Elige una organización";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {orgs.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name} · {o.city}, {o.country}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}

        {selected && <OrgSummary org={selected} />}
      </section>

      {/* Paso 2: Previsualización */}
      <section className="overflow-hidden rounded-2xl glass-strong p-5 lg:row-span-2">
        <div className="mb-4 flex items-center justify-between">
          <StepTitle step="2" title="Previsualización" />
          <a
            href={iframeSrc || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
              selected
                ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                : "pointer-events-none border-[var(--app-border)] bg-[var(--app-tint-2)] text-[var(--app-text-faint)]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" /> Abrir mapa
          </a>
        </div>
        <div className="overflow-hidden rounded-xl border border-[var(--app-border)] bg-[#0b1120]">
          {selected ? (
            <iframe
              key={selected.id}
              src={`/embed/map/${selected.id}`}
              title={`Vista previa del mapa de ${selected.name}`}
              className="h-[420px] w-full"
              loading="lazy"
            />
          ) : (
            <div className="grid h-[420px] place-items-center text-sm text-[var(--app-text-faint)]">
              <div className="text-center">
                <MapPin className="mx-auto mb-2 h-6 w-6" />
                Selecciona una empresa para previsualizar su mapa
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Paso 3: Código iframe */}
      <section className="rounded-2xl glass-strong p-5">
        <div className="mb-4 flex items-center justify-between">
          <StepTitle step="3" title="Código iframe" />
          <button
            onClick={copyCode}
            disabled={!selected}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
              selected
                ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25"
                : "pointer-events-none border-[var(--app-border)] bg-[var(--app-tint-2)] text-[var(--app-text-faint)]"
            }`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copiado" : "Copiar código"}
          </button>
        </div>

        {selected ? (
          <>
            <textarea
              ref={codeRef}
              readOnly
              value={iframeCode}
              rows={7}
              spellCheck={false}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full resize-none rounded-xl border border-[var(--app-border)] bg-[#0b1120] p-4 font-mono text-xs leading-relaxed text-cyan-200 focus:border-cyan-400/50 focus:outline-none"
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-[var(--app-text-faint)]">
                Pega este código en el HTML de tu sitio web.
              </span>
              <button
                onClick={copyUrl}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-[var(--app-text-dim)] transition-colors hover:text-cyan-300"
              >
                {copiedUrl ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Clipboard className="h-3.5 w-3.5" />
                )}
                Copiar URL
              </button>
            </div>
          </>
        ) : (
          <div className="grid min-h-[180px] place-items-center text-sm text-[var(--app-text-faint)]">
            <div className="text-center">
              <Code2 className="mx-auto mb-2 h-6 w-6" />
              El código se generará aquí
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StepTitle({ step, title }: { step: string; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-2.5">
      <span className="grid h-7 w-7 place-items-center rounded-full border border-cyan-400/40 bg-cyan-500/15 text-xs font-bold text-cyan-300">
        {step}
      </span>
      <h2 className="text-sm font-bold text-[var(--app-text)]">{title}</h2>
    </div>
  );
}

function OrgSummary({ org }: { org: OrganizationListItem }) {
  return (
    <div className="mt-4 flex items-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-tint-1)] p-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-lg">
        {org.logo || "◈"}
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Building2 className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate text-sm font-semibold text-[var(--app-text)]">
            {org.name}
          </span>
        </div>
        <div className="mt-0.5 truncate text-[11px] text-[var(--app-text-faint)]">
          {org.city}
          {org.state ? `, ${org.state}` : ""} · {org.country} ·{" "}
          {org.branchCount}{" "}
          {org.branchCount === 1 ? "sucursal" : "sucursales"}
        </div>
      </div>
    </div>
  );
}
