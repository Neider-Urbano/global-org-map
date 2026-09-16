"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { SessionUser } from "@/types";
import { api, apiPost } from "@/lib/client";
import { LANG_STORAGE_KEY, THEME_STORAGE_KEY, dict, type DictSection, type Lang } from "@/lib/i18n";

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <Providers>");
  return ctx;
}

type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme debe usarse dentro de <Providers>");
  return ctx;
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: <S extends DictSection>(section: S, key: keyof (typeof dict)[S]) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage debe usarse dentro de <Providers>");
  return ctx;
}

export function Providers({
  children,
  initialTheme = "dark",
}: {
  children: React.ReactNode;
  initialTheme?: Theme;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider initialTheme={initialTheme}>
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "oklch(0.16 0.03 240 / 0.95)",
            border: "1px solid oklch(0.5 0.09 215 / 0.5)",
            color: "oklch(0.95 0.01 240)",
            backdropFilter: "blur(14px)",
          },
        }}
      />
    </QueryClientProvider>
  );
}

function ThemeProvider({
  children,
  initialTheme,
}: {
  children: React.ReactNode;
  initialTheme: Theme;
}) {
  // initialTheme viene del layout raíz (Server Component), que ya leyó la
  // cookie y renderizó el <html> con la clase correcta — server y cliente
  // arrancan del mismo valor, sin inspeccionar `document` (eso es lo que
  // causaba el mismatch de hidratación).
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    // Cookie (no localStorage): el layout raíz la lee en el servidor para
    // renderizar el <html> con la clase correcta desde el primer HTML, sin
    // script de arranque ni parpadeo.
    document.cookie = `${THEME_STORAGE_KEY}=${t}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  return <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === "es" || saved === "en") setLangState(saved);
      } catch {
        // no-op
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, l);
    } catch {
      // no-op
    }
  };

  const t: LanguageContextValue["t"] = (section, key) => {
    const entry = dict[section][key] as { es: string; en: string };
    return entry[lang];
  };

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const me = await api<SessionUser>("/api/auth/me");
      setUser(me);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    api<SessionUser>("/api/auth/me")
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const u = await apiPost<SessionUser>("/api/auth/login", {
      email,
      password,
    });
    setUser(u);
  };

  const register = async (name: string, email: string, password: string) => {
    const u = await apiPost<SessionUser>("/api/auth/register", {
      name,
      email,
      password,
    });
    setUser(u);
  };

  const logout = async () => {
    try {
      await apiPost("/api/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}
