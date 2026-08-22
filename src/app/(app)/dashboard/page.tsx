import type { Metadata } from "next";
import DashboardView from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Métricas globales: organizaciones, sucursales, países y tendencias del monitoreo.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
