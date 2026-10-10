"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  Code2,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  Moon,
  Radar,
  Sun,
} from "lucide-react";
import { useAuth, useLanguage, useTheme } from "@/components/providers";
import {
  useMarkAllRead,
  useNotifications,
} from "@/hooks/use-notifications";
import { APP_NAME, ROLE_LABEL } from "@/constants";
import OrbitaMark from "@/components/shared/orbita-mark";

const LINKS = [
  { href: "/map", key: "map" as const, icon: MapIcon },
  { href: "/organizations", key: "organizations" as const, icon: Building2 },
  { href: "/dashboard", key: "dashboard" as const, icon: LayoutDashboard },
  { href: "/embed", key: "embed" as const, icon: Code2 },
  { href: "/command-center", key: "command" as const, icon: Radar },
];

export default function AppHeader() {
  const { user, loading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const pathname = usePathname();
  const { data } = useNotifications({ enabled: !!user });
  const markAll = useMarkAllRead();
  const [userOpen, setUserOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unread = data?.unread ?? 0;
  const links = user ? LINKS : LINKS.filter((l) => l.href !== "/dashboard");

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-white/5 dark:bg-[#0b1120]/80">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/map" className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-violet-500/25 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
            <OrbitaMark className="h-5 w-5" />
          </span>
          <span className="hidden sm:block">
            <span className="font-heading block text-sm leading-tight font-bold text-slate-900 dark:text-slate-100">
              {APP_NAME}
            </span>
            <span className="block text-[10px] leading-tight tracking-widest text-cyan-600 uppercase dark:text-cyan-400/80">
              Centro de Monitoreo
            </span>
          </span>
        </Link>

        <nav className="ml-2 flex items-center gap-1">
          {links.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "border border-cyan-400/30 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                    : "border border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <l.icon className="h-3.5 w-3.5" />
                {t("nav", l.key)}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/* Language + theme toggles */}
          <button
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            className="rounded-full px-2 py-1.5 font-mono text-[11px] font-semibold tracking-wide text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            aria-label="Cambiar idioma / Switch language"
          >
            {lang === "es" ? "ES" : "EN"}
          </button>
          <button
            onClick={toggleTheme}
            className="grid h-8 w-8 place-items-center rounded-full text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            aria-label="Cambiar tema / Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Notifications */}
          {user && (
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-slate-100 text-slate-500 transition-all hover:text-cyan-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-cyan-300"
              aria-label={t("nav", "notifications")}
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(244,63,94,0.8)]">
                  {unread}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="glass-strong absolute top-full right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl shadow-2xl shadow-black/20 dark:shadow-black/60">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-white/5">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {t("nav", "notifications")}
                  </span>
                  {unread > 0 && (
                    <button
                      onClick={() => markAll.mutate()}
                      className="text-xs text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
                    >
                      {t("nav", "markAllRead")}
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {data?.items.length === 0 && (
                    <div className="px-4 py-8 text-center text-sm text-slate-500">
                      {t("nav", "noNotifications")}
                    </div>
                  )}
                  {data?.items.map((n) => (
                    <div
                      key={n.id}
                      className={`border-b border-slate-200 px-4 py-3 text-sm dark:border-white/5 ${
                        n.read
                          ? "text-slate-500 dark:text-slate-400"
                          : "text-slate-900 dark:text-slate-100"
                      }`}
                    >
                      {n.message}
                      <div className="mt-1 text-[11px] text-slate-500">
                        {new Date(n.createdAt).toLocaleString(lang === "es" ? "es" : "en", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          )}

          {/* User */}
          {loading ? (
            <div className="h-9 w-9 animate-pulse rounded-full border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/5" />
          ) : user ? (
            <div ref={userRef} className="relative">
              <button
                onClick={() => setUserOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 py-1 pr-2 pl-1 transition-all hover:border-cyan-400/40 dark:border-white/10 dark:bg-white/5"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-[11px] font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-28 truncate text-xs text-slate-700 lg:block dark:text-slate-200">
                  {user.name.split(" ")[0]}
                </span>
              </button>
              {userOpen && (
                <div className="glass-strong absolute top-full right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl shadow-2xl shadow-black/20 dark:shadow-black/60">
                  <div className="border-b border-slate-200 px-4 py-3 dark:border-white/5">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{user.name}</div>
                    <div className="truncate text-xs text-slate-500">{user.email}</div>
                    <span className="mt-1.5 inline-block rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                      {ROLE_LABEL[user.role]}
                    </span>
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={() => {
                        setUserOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-500 hover:bg-rose-500/10 dark:text-rose-400"
                    >
                      <LogOut className="h-4 w-4" /> {t("nav", "logout")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-200"
            >
              <LogIn className="h-3.5 w-3.5" /> {t("nav", "login")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
