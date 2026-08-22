"use client";

import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import type { GeoResult } from "@/types";
import { api, apiPatch, apiPost } from "@/lib/client";

export function useGeocodeSearch(q: string, enabled: boolean) {
  return useQuery({
    queryKey: ["geocode", q],
    queryFn: () => api<GeoResult[]>(`/api/geocode?q=${encodeURIComponent(q)}`),
    enabled: enabled && q.trim().length > 2,
    staleTime: 60_000,
  });
}

export function useReverseGeocode() {
  return useMutation({
    mutationFn: (coords: { lat: number; lng: number }) =>
      apiPost<GeoResult>("/api/geocode", coords),
  });
}

export interface NotificationItem {
  id: string;
  type: string;
  message: string;
  read: boolean;
  createdAt: string;
  organizationId: string | null;
}

export function useNotifications({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      api<{ items: NotificationItem[]; unread: number }>("/api/notifications?limit=25"),
    refetchInterval: 30_000,
    enabled,
  });
}

export function useMarkAllRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiPatch("/api/notifications"),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
