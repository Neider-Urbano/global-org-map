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
  Network,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import {
  useMarkAllRead,
  useNotifications,
} from "@/hooks/use-notifications";
import { ROLE_LABEL } from "@/constants";

const LINKS = [
  { href: "/", label: "Mapa", icon: MapIcon },
  { href: "/organizations", label: "Organizaciones", icon: Building2 },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/embed", label: "Embed", icon: Code2 },
];

export default function AppHeader() {
  const { user, loading, logout } = useAuth();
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
    <header className="sticky top-0 z-50 border-b border-white/5 bg-[#0b1120]/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-violet-500/25 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
            <Network className="h-5 w-5 text-cyan-300" />
          </span>
          <span className="hidden sm:block">
            <span className="block text-sm leading-tight font-bold text-slate-100">
              Global Org Map
            </span>
            <span className="block text-[10px] leading-tight tracking-widest text-cyan-400/80 uppercase">
              Centro de Monitoreo
            </span>
          </span>
        </Link>

        <nav className="ml-2 flex items-center gap-1">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/30"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                }`}
              >
                <l.icon className="h-3.5 w-3.5" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {/* Notifications */}
          {user && (
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-300 transition-all hover:text-cyan-300"
              aria-label="Notificaciones"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(244,63,94,0.8)]">
                  {unread}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute top-full right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/60">
                <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                  <span className="text-sm font-semibold text-slate-100">Notificaciones</span>
                  {unread > 0 && (
                    <button
                      onClick={() => markAll.mutate()}
                      className="text-xs text-cyan-400 hover:text-cyan-300"
                    >
                      Marcar leídas
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {data?.items.length === 0 && (
                    <div className="px-4 py-8 text-center text-sm text-slate-500">
                      No hay notificaciones
                    </div>
                  )}
                  {data?.items.map((n) => (
                    <div
                      key={n.id}
                      className={`border-b border-white/5 px-4 py-3 text-sm ${
                        n.read ? "text-slate-400" : "text-slate-100"
                      }`}
                    >
                      {n.message}
                      <div className="mt-1 text-[11px] text-slate-500">
                        {new Date(n.createdAt).toLocaleString("es", {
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
            <div className="h-9 w-9 animate-pulse rounded-full border border-white/10 bg-white/5" />
          ) : user ? (
            <div ref={userRef} className="relative">
              <button
                onClick={() => setUserOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pr-2 pl-1 transition-all hover:border-cyan-400/40"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-[11px] font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-28 truncate text-xs text-slate-200 lg:block">
                  {user.name.split(" ")[0]}
                </span>
              </button>
              {userOpen && (
                <div className="absolute top-full right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/60">
                  <div className="border-b border-white/5 px-4 py-3">
                    <div className="truncate text-sm font-semibold text-slate-100">{user.name}</div>
                    <div className="truncate text-xs text-slate-500">{user.email}</div>
                    <span className="mt-1.5 inline-block rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      {ROLE_LABEL[user.role]}
                    </span>
                  </div>
                  <div className="p-1.5">
                    <button
                      onClick={() => {
                        setUserOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" /> Cerrar sesión
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200"
            >
              <LogIn className="h-3.5 w-3.5" /> Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
