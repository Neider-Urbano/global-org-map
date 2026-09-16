import type { Metadata } from "next";
import MapPageView from "@/components/main/map-page-view";

export const metadata: Metadata = {
  title: "Mapa",
};

export default function MapRoute() {
  return <MapPageView />;
}
