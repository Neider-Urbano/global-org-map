import type { Metadata } from "next";
import { Suspense } from "react";
import { Code2 } from "lucide-react";
import EmbedBuilder from "@/components/organizations/embed-builder";

export const metadata: Metadata = {
  title: "Mapa embebible",
  description:
    "Genera el código iframe para integrar el mapa de una organización y sus sucursales en cualquier sitio web.",
};

export default function EmbedPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-lg shadow-[0_0_16px_rgba(34,211,238,0.25)]">
            <Code2 className="h-5 w-5 text-cyan-300" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-slate-100">
              Generador de mapa embebible
            </h1>
            <p className="text-sm text-slate-500">
              Selecciona una empresa y obtén el código iframe para integrar su
              mapa en otra página web.
            </p>
          </div>
        </div>
      </div>
      <Suspense
        fallback={
          <div className="grid min-h-[50vh] place-items-center">
            <div className="h-8 w-8 animate-pulse rounded-full glass" />
          </div>
        }
      >
        <EmbedBuilder />
      </Suspense>
    </div>
  );
}
