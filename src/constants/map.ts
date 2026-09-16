export interface MapStyle {
  id: string;
  label: string;
  url: string;
  attribution: string;
  minZoom: number;
  maxZoom: number;
}

// Desde el 28-08-2026 CARTO exige API key para sus tiles gratuitos (antes
// anónimos); sin key, los tiles llegan igual pero con una marca de agua
// "API KEY REQUIRED". La key es gratis (5M tiles/mes) y se pide en
// https://carto.com/basemaps/apikey/ — se manda por correo sin aprobación.
const CARTO_API_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY ?? "";
const cartoUrl = (style: string) =>
  `https://basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png${
    CARTO_API_KEY ? `?key=${CARTO_API_KEY}` : ""
  }`;

export const MAP_STYLES: MapStyle[] = [
  {
    id: "dark",
    label: "Oscuro",
    url: cartoUrl("dark_all"),
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    minZoom: 1,
    maxZoom: 19,
  },
  {
    id: "standard",
    label: "Estándar",
    url: cartoUrl("rastertiles/voyager"),
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
    minZoom: 1,
    maxZoom: 19,
  },
  {
    id: "satellite",
    label: "Satélite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
    minZoom: 1,
    maxZoom: 19,
  },
];

export const DEFAULT_MAP_STYLE = "dark";
export const DEFAULT_CENTER: [number, number] = [20, 0];
export const DEFAULT_ZOOM = 2.4;

export const COUNTRY_FILL_DEFAULT = "rgba(30, 41, 59, 0.35)";
export const COUNTRY_FILL_DEFAULT_SAT = "rgba(15, 23, 42, 0.25)";
export const COUNTRY_STROKE_DEFAULT = "rgba(148, 163, 184, 0.35)";
export const COUNTRY_FILL_HIGHLIGHT = "rgba(34, 211, 238, 0.35)";
export const COUNTRY_STROKE_HIGHLIGHT = "#22d3ee";
