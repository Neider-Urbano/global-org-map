import { route, ok, fail, requireUser } from "@/lib/api";
import type { GeoResult } from "@/types";
import { getCountryByCode } from "@/data/countries";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const NOMINATIM = "https://nominatim.openstreetmap.org";

async function resolveCountryCode(countryName: string): Promise<string> {
  const code = getCountryByCode(countryName);
  if (code) return code.code;
  const query = encodeURIComponent(countryName);
  const res = await fetch(
    `${NOMINATIM}/search?q=${query}&format=json&limit=1&addressdetails=1`,
    { headers: { "User-Agent": "GlobalOrgMap/1.0" } },
  );
  if (res.ok) {
    const data = (await res.json()) as { address?: { country_code?: string } }[];
    if (data[0]?.address?.country_code) {
      return data[0].address.country_code.toUpperCase();
    }
  }
  return countryName;
}

function coerceCountryCode(code: string): string {
  const c = getCountryByCode(code);
  if (c) return c.code;
  return code;
}

export async function GET(req: Request) {
  return route(async () => {
    await requireUser();
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    if (q.trim().length < 2) return fail("Consulta demasiado corta", 400);

    const res = await fetch(
      `${NOMINATIM}/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=8&addressdetails=1`,
      { headers: { "User-Agent": "GlobalOrgMap/1.0" } },
    );

    if (!res.ok) return fail("Servicio de geocodificación no disponible", 502);

    const data = (await res.json()) as {
      lat: string;
      lon: string;
      display_name: string;
      address?: {
        country?: string;
        country_code?: string;
        state?: string;
        city?: string;
        town?: string;
        municipality?: string;
      };
    }[];

    const results: GeoResult[] = data.map((d) => {
      const country = d.address?.country ?? "";
      const countryCode = coerceCountryCode(
        (d.address?.country_code ?? "").toUpperCase(),
      );
      const city =
        d.address?.city ?? d.address?.town ?? d.address?.municipality ?? "";
      return {
        lat: Number(d.lat),
        lng: Number(d.lon),
        displayName: d.display_name,
        country,
        countryCode,
        state: d.address?.state ?? null,
        city: city || null,
      };
    });

    return ok(results);
  });
}

export async function POST(req: Request) {
  // Reverse geocoding helper: { lat, lng } -> GeoResult
  return route(async () => {
    await requireUser();
    const body = await req.json();
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return fail("Coordenadas inválidas", 400);
    }

    const res = await fetch(
      `${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1`,
      { headers: { "User-Agent": "GlobalOrgMap/1.0" } },
    );

    if (!res.ok) return fail("Servicio de geocodificación no disponible", 502);

    const d = (await res.json()) as {
      lat: string;
      lon: string;
      display_name: string;
      address?: {
        country?: string;
        country_code?: string;
        state?: string;
        city?: string;
        town?: string;
        municipality?: string;
      };
    };

    const countryCode = await resolveCountryCode(
      d.address?.country ?? d.display_name,
    );

    return ok({
      lat: Number(d.lat),
      lng: Number(d.lon),
      displayName: d.display_name,
      country: d.address?.country ?? "",
      countryCode,
      state: d.address?.state ?? null,
      city:
        d.address?.city ?? d.address?.town ?? d.address?.municipality ?? null,
    } satisfies GeoResult);
  });
}
