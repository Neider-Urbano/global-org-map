export type Lang = "es" | "en";

export const LANG_STORAGE_KEY = "orbita_lang";
export const THEME_STORAGE_KEY = "orbita_theme";

export const dict = {
  nav: {
    map: { es: "Mapa", en: "Map" },
    organizations: { es: "Organizaciones", en: "Organizations" },
    dashboard: { es: "Dashboard", en: "Dashboard" },
    embed: { es: "Embed", en: "Embed" },
    command: { es: "Comando", en: "Command" },
    search: { es: "Buscar organización, sucursal o país…", en: "Search organization, branch or country…" },
    login: { es: "Iniciar sesión", en: "Sign in" },
    logout: { es: "Cerrar sesión", en: "Sign out" },
    notifications: { es: "Notificaciones", en: "Notifications" },
    markAllRead: { es: "Marcar todas leídas", en: "Mark all read" },
    noNotifications: { es: "No hay notificaciones", en: "No notifications" },
    noResults: { es: "Sin resultados para", en: "No results for" },
    searching: { es: "Buscando...", en: "Searching..." },
    closeHint: { es: "Pulsa ESC para cerrar", en: "Press ESC to close" },
    clear: { es: "Limpiar", en: "Clear" },
    branches: { es: "Sucursales", en: "Branches" },
    countries: { es: "Países", en: "Countries" },
    orgSingular: { es: "organización", en: "organization" },
    orgPlural: { es: "organizaciones", en: "organizations" },
    myOrganizations: { es: "Organizaciones", en: "Organizations" },
  },
  auth: {
    login: { es: "Iniciar sesión", en: "Sign in" },
    register: { es: "Crear cuenta", en: "Create account" },
    fullName: { es: "Nombre completo", en: "Full name" },
    namePlaceholder: { es: "Ej: Ana Martínez", en: "e.g. Anna Smith" },
    email: { es: "Correo electrónico", en: "Email" },
    password: { es: "Contraseña", en: "Password" },
    passwordPlaceholderLogin: { es: "••••••••", en: "••••••••" },
    passwordPlaceholderRegister: { es: "Mínimo 6 caracteres", en: "At least 6 characters" },
    submitLogin: { es: "Entrar al mapa", en: "Enter the map" },
    submitRegister: { es: "Registrarme", en: "Sign up" },
    noAccount: { es: "¿No tienes cuenta?", en: "Don't have an account?" },
    hasAccount: { es: "¿Ya tienes cuenta?", en: "Already have an account?" },
    signUp: { es: "Regístrate", en: "Sign up" },
    signIn: { es: "Inicia sesión", en: "Sign in" },
    backToMap: { es: "Volver al mapa", en: "Back to map" },
    welcomeBack: { es: "Bienvenido de vuelta", en: "Welcome back" },
    accountCreated: { es: "Cuenta creada correctamente", en: "Account created successfully" },
    unexpectedError: { es: "Error inesperado", en: "Unexpected error" },
    errNameLength: { es: "El nombre debe tener al menos 2 caracteres", en: "Name must be at least 2 characters" },
    errEmailInvalid: { es: "Ingresa un correo válido", en: "Enter a valid email" },
    errPasswordRequired: { es: "Ingresa tu contraseña", en: "Enter your password" },
    errPasswordLength: { es: "La contraseña debe tener al menos 6 caracteres", en: "Password must be at least 6 characters" },
  },
} as const;

type Dict = typeof dict;
export type DictSection = keyof Dict;

export function translate<S extends DictSection, K extends keyof Dict[S]>(
  lang: Lang,
  section: S,
  key: K,
): string {
  const entry = dict[section][key] as { es: string; en: string };
  return entry[lang];
}
