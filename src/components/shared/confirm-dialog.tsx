"use client";

import { Loader2, AlertTriangle, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive,
  loading,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="max-w-sm rounded-2xl glass-strong p-0 shadow-2xl shadow-black/60">
        <div className="flex items-center justify-between border-b border-[var(--app-border)] px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-base font-bold text-[var(--app-text)]">
            <AlertTriangle
              className={`h-4 w-4 ${destructive ? "text-rose-400" : "text-amber-400"}`}
            />
            {title}
          </DialogTitle>
          <button
            onClick={onCancel}
            className="grid h-8 w-8 place-items-center rounded-lg text-[var(--app-text-dim)] hover:bg-[var(--app-tint-4)] hover:text-[var(--app-text)]"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-4">
          <p className="text-sm leading-relaxed text-[var(--app-text-dim)]">{description}</p>
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--app-border)] px-5 py-4">
          <button
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm text-[var(--app-text-dim)] hover:bg-[var(--app-tint-2)] hover:text-[var(--app-text)]"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:opacity-50 ${
              destructive
                ? "bg-rose-500/20 border border-rose-400/50 text-rose-200 hover:bg-rose-500/30"
                : "bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30"
            }`}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
