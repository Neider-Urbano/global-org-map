"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { Check, Copy } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { OrganizationListItem } from "@/types";

interface EmbedOptions {
  responsive: boolean;
  fullscreen: boolean;
  lazy: boolean;
  rounded: boolean;
  height: 360 | 500 | 640;
}

const TOGGLES: { key: Exclude<keyof EmbedOptions, "height">; label: string; hint: string }[] = [
  { key: "responsive", label: "Ancho adaptable", hint: "Ocupa el 100% del contenedor" },
  { key: "fullscreen", label: "Pantalla completa", hint: "Permite expandir el mapa" },
  { key: "lazy", label: "Carga diferida", hint: "Carga al entrar en pantalla" },
  { key: "rounded", label: "Bordes redondeados", hint: "Radio de 12px y borde sutil" },
];

const HEIGHTS = [360, 500, 640] as const;

const subscribeNoop = () => () => {};

export interface EmbedCodeGeneratorProps {
  organizations: OrganizationListItem[];
  defaultOrganizationId?: string | null;
  className?: string;
}

export default function EmbedCodeGenerator({
  organizations,
  defaultOrganizationId = null,
  className,
}: EmbedCodeGeneratorProps) {
  const [orgId, setOrgId] = useState<string | null>(defaultOrganizationId);
  const [options, setOptions] = useState<EmbedOptions>({
    responsive: true,
    fullscreen: true,
    lazy: true,
    rounded: true,
    height: 500,
  });
  const [copied, setCopied] = useState(false);

  // `window.location.origin` sólo existe en cliente; en SSR queda vacío sin romper la hidratación.
  const origin = useSyncExternalStore(subscribeNoop, () => window.location.origin, () => "");

  // Mientras la lista carga no hay selección; luego se toma la primera por defecto.
  const org = organizations.find((o) => o.id === orgId) ?? organizations[0] ?? null;
  const code = useMemo(() => (org ? buildIframe(`${origin}/embed/map/${org.id}`, org.name, options) : ""), [
    org,
    origin,
    options,
  ]);

  const copy = async () => {
    if (!code) return;
    const ok = await writeClipboard(code);
    if (!ok) {
      toast.error("El navegador bloqueó el portapapeles", {
        description: "Selecciona el código y cópialo manualmente.",
      });
      return;
    }
    setCopied(true);
    toast.success("Código copiado", { description: `Iframe de ${org?.name} listo para pegar.` });
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className={cn("glass-strong overflow-hidden rounded-2xl", className)}>
      <header className="border-b border-white/[0.06] px-5 py-4">
        <p className="font-mono text-[10px] tracking-[0.16em] text-[var(--app-text-faint)] uppercase">
          Distribución
        </p>
        <h2 className="mt-0.5 font-heading text-base font-semibold text-[var(--app-text)]">Mapa embebible</h2>
      </header>

      <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div>
            <Label>Organización</Label>
            <Select value={org?.id ?? null} onValueChange={setOrgId} disabled={organizations.length === 0}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Sin organizaciones">
                  {(v: string | null) => organizations.find((o) => o.id === v)?.name ?? "Elige una organización"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {organizations.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <ul className="divide-y divide-white/[0.05] rounded-xl border border-white/[0.06]">
            {TOGGLES.map((t) => (
              <li key={t.key}>
                <label className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors hover:bg-white/[0.02]">
                  <span className="min-w-0">
                    <span className="block text-[12.5px] text-[var(--app-text)]">{t.label}</span>
                    <span className="block truncate text-[11px] text-[var(--app-text-faint)]">{t.hint}</span>
                  </span>
                  <Switch
                    checked={options[t.key]}
                    onCheckedChange={(v) => setOptions((o) => ({ ...o, [t.key]: v }))}
                  />
                </label>
              </li>
            ))}
          </ul>

          <div>
            <Label>Altura</Label>
            <div className="grid grid-cols-3 rounded-lg border border-white/[0.06] bg-black/20 p-0.5">
              {HEIGHTS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setOptions((o) => ({ ...o, height: h }))}
                  className={cn(
                    "relative rounded-md py-1 font-mono text-[11px] tabular-nums transition-colors",
                    options.height === h ? "text-[var(--app-text)]" : "text-[var(--app-text-faint)] hover:text-[var(--app-text-dim)]",
                  )}
                >
                  {options.height === h && (
                    <motion.span
                      layoutId="embed-height"
                      className="absolute inset-0 rounded-md bg-white/[0.07] ring-1 ring-white/10"
                      transition={{ type: "spring", stiffness: 500, damping: 36 }}
                    />
                  )}
                  <span className="relative">{h}px</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative min-w-0">
          <div className="mb-2 flex items-center justify-between">
            <Label className="mb-0">Código</Label>
            <motion.button
              type="button"
              onClick={copy}
              disabled={!code}
              whileTap={{ scale: 0.94 }}
              className={cn(
                "relative flex h-7 items-center gap-1.5 overflow-hidden rounded-lg border px-2.5 text-[12px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-40",
                copied
                  ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                  : "border-cyan-400/30 bg-cyan-400/10 text-cyan-100 hover:bg-cyan-400/15",
              )}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={copied ? "ok" : "copy"}
                  initial={{ y: 12, opacity: 0, filter: "blur(2px)" }}
                  animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                  exit={{ y: -12, opacity: 0, filter: "blur(2px)" }}
                  transition={{ duration: 0.18 }}
                  className="flex items-center gap-1.5"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copiado" : "Copiar"}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          <motion.pre
            key={code}
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              "min-h-[11rem] overflow-x-auto rounded-xl border bg-[#060a13] p-4 font-mono text-[12px] leading-relaxed transition-[border-color,box-shadow] duration-300",
              copied
                ? "border-emerald-400/40 shadow-[0_0_24px_-8px_rgb(52_211_153/0.5)]"
                : "border-white/[0.06]",
            )}
          >
            {code ? <HighlightedHtml code={code} /> : <span className="text-slate-500">Selecciona una organización.</span>}
          </motion.pre>
        </div>
      </div>
    </section>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-2 font-mono text-[10px] tracking-[0.14em] text-[var(--app-text-faint)] uppercase", className)}>
      {children}
    </div>
  );
}

function buildIframe(src: string, title: string, o: EmbedOptions): string {
  const style = o.rounded ? "border:1px solid rgba(148,163,184,.2);border-radius:12px" : "border:0";
  const attrs = [
    `src="${src}"`,
    `title="${escapeAttr(`Mapa de ${title}`)}"`,
    `width="${o.responsive ? "100%" : "800"}"`,
    `height="${o.height}"`,
    `style="${style}"`,
    o.lazy && 'loading="lazy"',
    o.fullscreen && "allowfullscreen",
    'referrerpolicy="strict-origin-when-cross-origin"',
  ].filter(Boolean);
  return `<iframe\n  ${attrs.join("\n  ")}\n></iframe>`;
}

/** Clipboard API con respaldo `execCommand` para iframes o contextos sin permiso. */
async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  }
}

function escapeAttr(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** Resaltado mínimo para el iframe generado: etiqueta, atributo y valor. */
function HighlightedHtml({ code }: { code: string }) {
  return code.split("\n").map((line, i) => {
    const attr = line.match(/^(\s*)([\w-]+)(?:="([^"]*)")?$/);
    return (
      <div key={i}>
        {attr ? (
          <>
            {attr[1]}
            <span className="text-violet-300">{attr[2]}</span>
            {attr[3] !== undefined && (
              <>
                <span className="text-slate-500">=</span>
                <span className="text-emerald-300">&quot;{attr[3]}&quot;</span>
              </>
            )}
          </>
        ) : (
          <span className="text-cyan-300">{line}</span>
        )}
      </div>
    );
  });
}
