"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ApiListResponse,
  BranchFormData,
  BranchItem,
  OrgFilters,
  OrganizationDetail,
  OrganizationFormData,
  OrganizationListItem,
} from "@/types";
import { api, apiDelete, apiPatch, apiPost } from "@/lib/client";

export const orgKeys = {
  all: ["organizations"] as const,
  list: (filters: OrgFilters) => ["organizations", "list", filters] as const,
  detail: (id: string) => ["organizations", "detail", id] as const,
  branches: (id: string) => ["organizations", "branches", id] as const,
};

export function useOrganizations(filters: OrgFilters) {
  return useQuery({
    queryKey: orgKeys.list(filters),
    queryFn: () =>
      api<ApiListResponse<OrganizationListItem>>(
        `/api/organizations?${new URLSearchParams(
          Object.fromEntries(
            Object.entries(filters).filter(([, v]) => v !== undefined && v !== "" && v !== null).map(([k, v]) => [k, String(v)]),
          ),
        )}`,
      ),
  });
}

export function useOrganization(id: string | null) {
  return useQuery({
    queryKey: orgKeys.detail(id ?? ""),
    queryFn: () => api<OrganizationDetail>(`/api/organizations/${id}`),
    enabled: !!id,
  });
}

export function useBranches(orgId: string | null) {
  return useQuery({
    queryKey: orgKeys.branches(orgId ?? ""),
    queryFn: () => api<BranchItem[]>(`/api/organizations/${orgId}/branches`),
    enabled: !!orgId,
  });
}

export function useCreateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: OrganizationFormData) =>
      apiPost<OrganizationDetail>("/api/organizations", data),
    onSuccess: () => qc.invalidateQueries({ queryKey: orgKeys.all }),
  });
}

export function useUpdateOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<OrganizationFormData> }) =>
      apiPatch<OrganizationDetail>(`/api/organizations/${id}`, data),
    onSuccess: (org) => {
      qc.invalidateQueries({ queryKey: orgKeys.all });
      qc.invalidateQueries({ queryKey: orgKeys.detail(org.id) });
    },
  });
}

export function useDeleteOrganization() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete<{ id: string }>(`/api/organizations/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: orgKeys.all }),
  });
}

export function useCreateBranch(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BranchFormData) =>
      apiPost<BranchItem>(`/api/organizations/${orgId}/branches`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKeys.branches(orgId) });
      qc.invalidateQueries({ queryKey: orgKeys.detail(orgId) });
      qc.invalidateQueries({ queryKey: orgKeys.all });
    },
  });
}

export function useUpdateBranch(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BranchFormData> }) =>
      apiPatch<BranchItem>(`/api/branches/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKeys.branches(orgId) });
      qc.invalidateQueries({ queryKey: orgKeys.detail(orgId) });
    },
  });
}

export function useDeleteBranch(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete<{ id: string }>(`/api/branches/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKeys.branches(orgId) });
      qc.invalidateQueries({ queryKey: orgKeys.detail(orgId) });
      qc.invalidateQueries({ queryKey: orgKeys.all });
    },
  });
}
