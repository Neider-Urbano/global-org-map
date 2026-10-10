import type { BranchItem, BranchStatus, OrganizationListItem } from "@/types";

/** Punto de una serie de actividad (p. ej. cambios de ubicación por día). */
export interface ActivityPoint {
  label: string;
  value: number;
}

/**
 * Unidad que se pinta en el mapa y en el sidebar: una sede principal (HQ de
 * una organización) o una sucursal. Normaliza `OrganizationListItem` y
 * `BranchItem` para que los componentes del centro de comando no dependan de
 * la forma de cada endpoint.
 */
export interface Site {
  id: string;
  kind: "hq" | "branch";
  name: string;
  /** Organización ("equipo") a la que pertenece; para una HQ es su propio id. */
  organizationId: string;
  organizationName: string;
  logo: string | null;
  city: string;
  country: string;
  countryCode: string;
  status: BranchStatus;
  latitude: number;
  longitude: number;
  /** Para HQs: número de sucursales. Para sucursales: redes sociales vinculadas. */
  linkedCount: number;
  /** 0–100: qué tan completa está la ficha de contacto. */
  completeness: number;
  /** Serie opcional; si llega vacía el sidebar no dibuja sparkline. */
  activity?: ActivityPoint[];
}

export function orgToSite(org: OrganizationListItem): Site {
  const filled = [org.description, org.state, org.employees, org.foundedAt].filter(
    (v) => v !== null && v !== "" && v !== 0,
  ).length;
  return {
    id: org.id,
    kind: "hq",
    name: org.name,
    organizationId: org.id,
    organizationName: org.name,
    logo: org.logo,
    city: org.city,
    country: org.country,
    countryCode: org.countryCode,
    status: org.status,
    latitude: org.latitude,
    longitude: org.longitude,
    linkedCount: org.branchCount,
    completeness: Math.round((filled / 4) * 100),
  };
}

export function branchToSite(
  branch: BranchItem,
  org: { id: string; name: string; logo: string | null },
): Site {
  const filled = [
    branch.responsibleName,
    branch.phone,
    branch.email,
    branch.schedule,
    branch.socialNetworks.length > 0 ? "y" : null,
  ].filter(Boolean).length;
  return {
    id: branch.id,
    kind: "branch",
    name: branch.name,
    organizationId: org.id,
    organizationName: org.name,
    logo: org.logo,
    city: branch.city,
    country: branch.country,
    countryCode: branch.countryCode,
    status: branch.status,
    latitude: branch.latitude,
    longitude: branch.longitude,
    linkedCount: branch.socialNetworks.length,
    completeness: Math.round((filled / 5) * 100),
  };
}
