import { z } from "zod";
import { SOCIAL_PLATFORM_VALUES } from "@/constants";

const baseLocation = {
  country: z.string().min(2, "País requerido"),
  countryCode: z.string().min(2, "Código de país requerido"),
  state: z.string().nullable().optional(),
  city: z.string().min(2, "Ciudad requerida"),
  address: z.string().min(2, "Dirección requerida"),
  latitude: z
    .number()
    .min(-90, "Latitud inválida")
    .max(90, "Latitud inválida"),
  longitude: z
    .number()
    .min(-180, "Longitud inválida")
    .max(180, "Longitud inválida"),
};

export const socialNetworkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORM_VALUES, {
    message: "Plataforma de red social inválida",
  }),
  url: z.string().trim().min(2, "URL de red social requerida").max(500),
});

export const socialNetworksSchema = z
  .array(socialNetworkSchema)
  .max(12, "Máximo 12 redes sociales");

export const createOrganizationSchema = z.object({
  ...baseLocation,
  name: z.string().min(2, "El nombre es muy corto").max(120),
  logo: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  website: z.string().nullable().optional(),
  email: z.string().email("Correo inválido").nullable().optional(),
  phone: z.string().nullable().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  employees: z.number().int().min(0).default(0),
  foundedAt: z.string().nullable().optional(),
  socialNetworks: socialNetworksSchema.optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();

export const createBranchSchema = z.object({
  ...baseLocation,
  name: z.string().min(2, "El nombre es muy corto").max(120),
  responsibleName: z.string().nullable().optional(),
  responsibleRole: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().email("Correo inválido").nullable().optional(),
  schedule: z.string().nullable().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  socialNetworks: socialNetworksSchema.optional(),
});

export const updateBranchSchema = createBranchSchema.partial();

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
