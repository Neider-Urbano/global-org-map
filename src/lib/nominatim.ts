const NOMINATIM_BASE = "https://nominatim.openstreetmap.org";
const USER_AGENT = "Orbita/1.0";

// La política de uso de Nominatim permite ~1 req/seg en total, sin importar
// cuántos usuarios de la app estén buscando al mismo tiempo. Este throttle
// serializa las llamadas salientes para cumplirla; con una instancia única
// alcanza, si la app se corre en varios procesos hace falta coordinarlo
// afuera (o migrar a un proveedor con API key propia).
const MIN_INTERVAL_MS = 1100;
let queue: Promise<unknown> = Promise.resolve();
let lastRequestAt = 0;

function throttledFetch(path: string): Promise<Response> {
  const run = async (): Promise<Response> => {
    const wait = Math.max(0, lastRequestAt + MIN_INTERVAL_MS - Date.now());
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    lastRequestAt = Date.now();
    return fetch(`${NOMINATIM_BASE}${path}`, {
      headers: { "User-Agent": USER_AGENT },
    });
  };
  const result = queue.then(run, run);
  queue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

export interface NominatimAddress {
  country?: string;
  country_code?: string;
  state?: string;
  city?: string;
  town?: string;
  municipality?: string;
}

export interface NominatimPlace {
  lat: string;
  lon: string;
  display_name: string;
  address?: NominatimAddress;
}

export async function nominatimSearch(
  query: string,
  limit: number,
): Promise<NominatimPlace[]> {
  const res = await throttledFetch(
    `/search?q=${encodeURIComponent(query)}&format=jsonv2&limit=${limit}&addressdetails=1`,
  );
  if (!res.ok) throw new Error("nominatim_unavailable");
  return (await res.json()) as NominatimPlace[];
}

export async function nominatimReverse(
  lat: number,
  lng: number,
): Promise<NominatimPlace> {
  const res = await throttledFetch(
    `/reverse?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1`,
  );
  if (!res.ok) throw new Error("nominatim_unavailable");
  return (await res.json()) as NominatimPlace;
}
