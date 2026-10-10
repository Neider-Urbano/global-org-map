import type { Metadata } from "next";
import CommandCenterView from "@/components/command-center/CommandCenterView";

export const metadata: Metadata = {
  title: "Centro de comando",
  description: "Mapa vivo de sedes y sucursales, control de acceso y distribución de mapas embebibles.",
};

export default function CommandCenterPage() {
  return <CommandCenterView />;
}
