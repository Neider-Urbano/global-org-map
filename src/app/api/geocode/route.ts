import { route, ok, fail, requireUser } from "@/lib/api";
import type { GeoResult } from "@/types";
import { getCountryByCode } from "@/data/countries";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { nominatimSearch, nominatimReverse, type NominatimPlace } from "@/lib/nominatim";

// Nominatim tolera poco tráfico por cliente; esto evita que un solo usuario
// agote la cuota compartida o haga que bloqueen la IP de la app. El límite
// global de ~1 req/seg hacia Nominatim se aplica aparte, en lib/nominatim.
const GEOCODE_LIMIT = 20;
const GEOCODE_WINDOW_MS = 60_000;

export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function resolveCountryCode(countryName: string): Promise<string> {
  const code = getCountryByCode(countryName);
  if (code) return code.code;
  try {
    const [place] = await nominatimSearch(countryName, 1);
    if (place?.address?.country_code) {
      return place.address.country_code.toUpperCase();
    }
  } catch {
    // si Nominatim falla acá, seguimos con el nombre tal cual llegó
  }
  return countryName;
}

function coerceCountryCode(code: string): string {
  const c = getCountryByCode(code);
  if (c) return c.code;
  return code;
}

function toGeoResult(d: NominatimPlace, countryCode: string): GeoResult {
  const city = d.address?.city ?? d.address?.town ?? d.address?.municipality ?? "";
  return {
    lat: Number(d.lat),
    lng: Number(d.lon),
    displayName: d.display_name,
    country: d.address?.country ?? "",
    countryCode,
    state: d.address?.state ?? null,
    city: city || null,
  };
}

export async function GET(req: Request) {
  return route(async () => {
    await requireUser();
    const rl = rateLimit(`geocode:${getClientIp(req)}`, GEOCODE_LIMIT, GEOCODE_WINDOW_MS);
    if (!rl.allowed) return fail("Demasiadas búsquedas, esperá un momento", 429);

    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    if (q.trim().length < 2) return fail("Consulta demasiado corta", 400);

    let places: NominatimPlace[];
    try {
      places = await nominatimSearch(q, 8);
    } catch {
      return fail("Servicio de geocodificación no disponible", 502);
    }

    const results: GeoResult[] = places.map((d) =>
      toGeoResult(d, coerceCountryCode((d.address?.country_code ?? "").toUpperCase())),
    );

    return ok(results);
  });
}

export async function POST(req: Request) {
  // Reverse geocoding helper: { lat, lng } -> GeoResult
  return route(async () => {
    await requireUser();
    const rl = rateLimit(`geocode:${getClientIp(req)}`, GEOCODE_LIMIT, GEOCODE_WINDOW_MS);
    if (!rl.allowed) return fail("Demasiadas búsquedas, esperá un momento", 429);

    const body = await req.json();
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return fail("Coordenadas inválidas", 400);
    }

    let place: NominatimPlace;
    try {
      place = await nominatimReverse(lat, lng);
    } catch {
      return fail("Servicio de geocodificación no disponible", 502);
    }

    const countryCode = await resolveCountryCode(place.address?.country ?? place.display_name);

    return ok(toGeoResult(place, countryCode));
  });
}
