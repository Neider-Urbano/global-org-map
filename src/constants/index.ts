export const APP_NAME = "Global Org Map";
export const APP_TAGLINE = "Centro de Monitoreo Geográfico";

export const ORG_STATUSES = [
  { value: "ACTIVE", label: "Activa" },
  { value: "INACTIVE", label: "Inactiva" },
] as const;

export const BRANCH_STATUSES = [
  { value: "ACTIVE", label: "Activa" },
  { value: "INACTIVE", label: "Inactiva" },
] as const;

export const ROLES = [
  { value: "ADMIN", label: "Administrador" },
  { value: "EDITOR", label: "Editor" },
  { value: "VIEWER", label: "Visualizador" },
] as const;

export const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Administrador",
  EDITOR: "Editor",
  VIEWER: "Visualizador",
};

export const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Activa",
  INACTIVE: "Inactiva",
};

export const CONTINENTS = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
  "Seven seas (open ocean)",
];

export const CAN_EDIT_ROLES = ["ADMIN", "EDITOR"] as const;

export const SOCIAL_PLATFORM_VALUES = [
  "instagram",
  "facebook",
  "youtube",
  "x",
  "linkedin",
  "tiktok",
  "whatsapp",
  "other",
] as const;

export type SocialPlatformValue = (typeof SOCIAL_PLATFORM_VALUES)[number];

const SOCIAL_PLATFORM_LABELS: Record<SocialPlatformValue, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  other: "Otras",
};

export const SOCIAL_PLATFORMS = SOCIAL_PLATFORM_VALUES.map((value) => ({
  value,
  label: SOCIAL_PLATFORM_LABELS[value],
}));

export const SOCIAL_PLATFORM_LABEL: Record<string, string> = SOCIAL_PLATFORM_LABELS;
