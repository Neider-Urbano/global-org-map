"use client";

import { useQuery } from "@tanstack/react-query";
import type { DashboardStats, SearchResult } from "@/types";
import { api } from "@/lib/client";

export function useStats() {
  return useQuery({
    queryKey: ["stats"],
    queryFn: () => api<DashboardStats>("/api/stats"),
    refetchInterval: 60_000,
  });
}

export function useSearch(q: string) {
  return useQuery({
    queryKey: ["search", q],
    queryFn: () => api<SearchResult>(`/api/search?q=${encodeURIComponent(q)}`),
    enabled: q.trim().length > 1,
    staleTime: 10_000,
  });
}
