import { z } from "zod";

export const orgFiltersSchema = z.object({
  q: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  minBranches: z.coerce.number().int().min(0).optional(),
  maxBranches: z.coerce.number().int().min(0).optional(),
  fromDate: z.string().optional(),
  toDate: z.string().optional(),
  sortBy: z
    .enum(["name", "createdAt", "employees", "branchCount"])
    .default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(12),
});

export type OrgFiltersInput = z.infer<typeof orgFiltersSchema>;
