"use client";

import { Plus, X } from "lucide-react";
import type { SocialNetworkItem, SocialPlatform } from "@/types";
import { SOCIAL_PLATFORMS } from "@/constants";

const MAX_SOCIAL = 12;

export interface SocialNetworksEditorProps {
  value: SocialNetworkItem[];
  onChange: (next: SocialNetworkItem[]) => void;
}

export default function SocialNetworksEditor({
  value,
  onChange,
}: SocialNetworksEditorProps) {
  const update = (index: number, patch: Partial<SocialNetworkItem>) => {
    onChange(
      value.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      {value.length === 0 && (
        <p className="text-xs text-[var(--app-text-faint)]">
          Sin redes sociales registradas
        </p>
      )}
      {value.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <select
            value={item.platform}
            onChange={(e) =>
              update(index, { platform: e.target.value as SocialPlatform })
            }
            className="input-dark w-32 shrink-0"
          >
            {SOCIAL_PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <input
            value={item.url}
            onChange={(e) => update(index, { url: e.target.value })}
            placeholder="https://… o @usuario"
            className="input-dark min-w-0 flex-1"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--app-text-dim)] transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            aria-label="Quitar red social"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      {value.length < MAX_SOCIAL && (
        <button
          type="button"
          onClick={() =>
            onChange([...value, { platform: "instagram", url: "" }])
          }
          className="flex items-center gap-1.5 rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-2)] px-3 py-1.5 text-xs font-medium text-[var(--app-text-dim)] transition-all hover:bg-[var(--app-tint-4)] hover:text-cyan-300"
        >
          <Plus className="h-3.5 w-3.5" /> Agregar red social
        </button>
      )}
    </div>
  );
}
