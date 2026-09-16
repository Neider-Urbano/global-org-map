"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, LocateFixed, MapPin, Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useGeocodeSearch, useReverseGeocode } from "@/hooks/use-notifications";
import type { GeoResult } from "@/types";
import { toast } from "sonner";

const MapView = dynamic(() => import("@/components/map/MapView"), { ssr: false });

export interface LocationPickerProps {
  value: { lat: number; lng: number } | null;
  onResult: (place: GeoResult | null) => void;
  compact?: boolean;
}

export default function LocationPicker({
  value,
  onResult,
  compact,
}: LocationPickerProps) {
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [results, setResults] = useState<GeoResult[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(value);
  const reverse = useReverseGeocode();
  const lastQuery = useRef("");

  const { data, isFetching } = useGeocodeSearch(q, searching);

  useEffect(() => {
    if (data && lastQuery.current === q) setResults(data);
  }, [data, q]);

  const handleResult = (r: GeoResult) => {
    setCoords({ lat: r.lat, lng: r.lng });
    onResult(r);
    setResults([]);
    setSearching(false);
  };

  const handlePick = (lat: number, lng: number) => {
    setCoords({ lat, lng });
    onResult({ lat, lng, displayName: "", country: "", countryCode: "", state: null, city: null });
    reverse.mutate(
      { lat, lng },
      {
        onSuccess: (r) => onResult(r),
        onError: () => toast.warning("No se pudo obtener la dirección del punto"),
      },
    );
  };

  const locate = () => {
    if (!navigator.geolocation) {
      toast.error("Tu navegador no soporta geolocalización");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const { latitude, longitude } = pos.coords;
        handlePick(latitude, longitude);
      },
      () => {
        setLocating(false);
        toast.error("No se pudo obtener tu ubicación");
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  return (
    <div className="space-y-3">
      {/* Address search + locate */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--app-text-faint)]" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSearching(true);
              lastQuery.current = e.target.value;
            }}
            onBlur={() => setTimeout(() => setResults([]), 150)}
            placeholder="Buscar dirección, ciudad o país…"
            className="w-full rounded-lg glass px-8 py-2 text-xs text-[var(--app-text)] placeholder:text-[var(--app-text-faint)] focus:border-cyan-400/50 focus:outline-none"
          />
          {isFetching && (
            <Loader2 className="absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-cyan-400" />
          )}
          {results.length > 0 && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 overflow-hidden rounded-xl glass-strong shadow-xl shadow-black/60">
              {results.slice(0, 6).map((r, i) => (
                <button
                  key={i}
                  onMouseDown={() => handleResult(r)}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-cyan-500/10"
                >
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                  <span className="min-w-0">
                    <span className="block truncate text-xs text-[var(--app-text)]">
                      {r.displayName}
                    </span>
                    <span className="block text-[10px] text-[var(--app-text-faint)]">
                      {r.country}
                      {r.state ? ` · ${r.state}` : ""}
                      {r.city ? ` · ${r.city}` : ""}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 transition-all hover:bg-cyan-500/25"
        >
          {locating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5" />
          )}
          Ubicarme
        </button>
      </div>

      {/* Mini map */}
      <div className="overflow-hidden rounded-xl border border-[var(--app-border)]">
        <MapView
          height={compact ? "160px" : "220px"}
          organizations={[]}
          selected={null}
          picking
          picked={coords}
          onPick={handlePick}
          interactive
          mapStyle="dark"
        />
      </div>

      {/* Coords readout */}
      <div className="flex items-center justify-between rounded-lg border border-[var(--app-border)] bg-[var(--app-tint-1)] px-3 py-2">
        <span className="flex items-center gap-1.5 text-[11px] text-[var(--app-text-dim)]">
          <MapPin className="h-3.5 w-3.5 text-cyan-400" />
          {coords ? (
            <span className="font-mono">
              {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </span>
          ) : (
            "Haz clic en el mapa para elegir coordenadas"
          )}
        </span>
        {coords && (
          <button
            type="button"
            onClick={() => {
              setCoords(null);
              onResult(null);
            }}
            className="text-[10px] text-[var(--app-text-faint)] hover:text-rose-300"
          >
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
