"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building2,
  Code2,
  Globe,
  LayoutDashboard,
  LogIn,
  LogOut,
  Map as MapIcon,
  MapPin,
  Network,
  Search,
  X,
  Radar,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import { useMarkAllRead, useNotifications } from "@/hooks/use-notifications";
import { useSearch } from "@/hooks/use-search";
import { ROLE_LABEL } from "@/constants";
import { getCountryByCode } from "@/data/countries";
import type { MapFocus } from "@/components/map/MapView";
import type { SearchResult } from "@/types";

export interface SearchTarget {
  focus: MapFocus;
  organizationId?: string;
  label: string;
  subtitle: string;
  kind: "organization" | "branch" | "country";
}

export interface AppNavProps {
  className?: string;
  onNavigateTarget?: (target: SearchTarget) => void;
  searchRef?: React.MutableRefObject<HTMLInputElement | null>;
}

const NAV_LINKS = [
  { href: "/", label: "Mapa", icon: MapIcon },
  { href: "/organizations", label: "Organizaciones", icon: Building2 },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/embed", label: "Embed", icon: Code2 },
];

function SearchDropdown({
  q,
  setQ,
  onPick,
  onClose,
  inputRef,
}: {
  q: string;
  setQ: (s: string) => void;
  onPick: (t: SearchTarget) => void;
  onClose: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const { data, isFetching } = useSearch(q);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  if (q.trim().length <= 1) return null;

  const result: SearchResult = data ?? {
    organizations: [],
    branches: [],
    countries: [],
  };

  return (
    <div
      ref={ref}
      className="absolute top-full right-0 left-0 z-[700] mt-2 overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/60"
    >
      <div className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
        {isFetching && (
          <div className="px-4 py-6 text-center text-sm text-slate-400">
            <Radar className="mx-auto mb-2 h-5 w-5 animate-spin text-cyan-400" />
            Buscando...
          </div>
        )}
        {!isFetching &&
          result.organizations.length === 0 &&
          result.branches.length === 0 &&
          result.countries.length === 0 && (
            <div className="px-4 py-6 text-center text-sm text-slate-400">
              Sin resultados para “{q}”
            </div>
          )}

        {result.organizations.length > 0 && (
          <Group label={`Organizaciones (${result.organizations.length})`}>
            {result.organizations.map((o) => (
              <ResultRow
                key={o.id}
                icon={<Building2 className="h-4 w-4 text-cyan-400" />}
                label={o.name}
                subtitle={`${o.city}, ${o.country}`}
                onClick={() =>
                  onPick({
                    kind: "organization",
                    label: o.name,
                    subtitle: `${o.city}, ${o.country}`,
                    organizationId: o.id,
                    focus: {
                      lat: o.latitude,
                      lng: o.longitude,
                      zoom: 4,
                      key: o.id,
                    },
                  })
                }
              />
            ))}
          </Group>
        )}

        {result.branches.length > 0 && (
          <Group label={`Sucursales (${result.branches.length})`}>
            {result.branches.map((b) => (
              <ResultRow
                key={b.id}
                icon={<MapPin className="h-4 w-4 text-violet-400" />}
                label={`${b.name} · ${b.organizationName}`}
                subtitle={`${b.city}, ${b.country}`}
                onClick={() =>
                  onPick({
                    kind: "branch",
                    label: b.organizationName,
                    subtitle: `${b.name} · ${b.city}, ${b.country}`,
                    organizationId: b.organizationId,
                    focus: {
                      lat: b.latitude,
                      lng: b.longitude,
                      zoom: 5,
                      key: `b-${b.id}`,
                    },
                  })
                }
              />
            ))}
          </Group>
        )}

        {result.countries.length > 0 && (
          <Group label={`Países (${result.countries.length})`}>
            {result.countries.map((c) => {
              const meta = getCountryByCode(c.countryCode);
              return (
                <ResultRow
                  key={c.countryCode}
                  icon={<Globe className="h-4 w-4 text-emerald-400" />}
                  label={c.name}
                  subtitle={`${c.count} ${c.count === 1 ? "organización" : "organizaciones"}`}
                  onClick={() =>
                    meta &&
                    onPick({
                      kind: "country",
                      label: c.name,
                      subtitle: `${c.count} organizaciones`,
                      focus: {
                        lat: meta.lat,
                        lng: meta.lng,
                        zoom: 3.5,
                        key: `c-${c.countryCode}`,
                      },
                    })
                  }
                />
              );
            })}
          </Group>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-white/5 bg-black/30 px-4 py-2 text-[10px] text-slate-500">
        <span>Pulsa ESC para cerrar</span>
        <button
          onClick={() => setQ("")}
          className="flex items-center gap-1 hover:text-slate-300"
        >
          <X className="h-3 w-3" /> Limpiar
        </button>
      </div>
      <input
        ref={inputRef}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />
    </div>
  );
}

function Group({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-1">
      <div className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
        {label}
      </div>
      {children}
    </div>
  );
}

function ResultRow({
  icon,
  label,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-cyan-500/10"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm text-slate-100">{label}</span>
        <span className="block truncate text-xs text-slate-500">
          {subtitle}
        </span>
      </span>
    </button>
  );
}

function NotificationsBell() {
  const { data } = useNotifications();
  const markAll = useMarkAllRead();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const unread = data?.unread ?? 0;
  const items = data?.items ?? [];

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-9 w-9 place-items-center rounded-full glass text-slate-300 transition-all hover:text-cyan-300"
        aria-label="Notificaciones"
      >
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(244,63,94,0.8)]">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 z-[700] mt-2 w-80 overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/60">
          <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
            <span className="text-sm font-semibold text-slate-100">
              Notificaciones
            </span>
            {unread > 0 && (
              <button
                onClick={() => markAll.mutate()}
                className="text-xs text-cyan-400 hover:text-cyan-300"
              >
                Marcar todas leídas
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && (
              <div className="px-4 py-8 text-center text-sm text-slate-500">
                No hay notificaciones
              </div>
            )}
            {items.map((n) => (
              <div
                key={n.id}
                className={`border-b border-white/5 px-4 py-3 text-sm ${
                  n.read ? "text-slate-400" : "text-slate-100"
                }`}
              >
                <div className="flex items-start gap-2">
                  {!n.read && (
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
                  )}
                  <span>{n.message}</span>
                </div>
                <div className="mt-1 pl-3.5 text-[11px] text-slate-500">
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
  );
}

export default function AppNav({
  className = "",
  onNavigateTarget,
  searchRef,
}: AppNavProps) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isMap = pathname === "/";
  const navLinks = user
    ? NAV_LINKS
    : NAV_LINKS.filter((l) => l.href !== "/dashboard");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setShowSearch(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearch(true);
        setTimeout(() => searchInput.current?.focus(), 0);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header
      className={`pointer-events-none absolute inset-x-0 top-0 z-[600] px-4 pt-4 ${className}`}
    >
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl glass-strong px-4 py-2.5 shadow-xl shadow-black/40">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-500/30 to-violet-500/30 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.35)]">
            <Network className="h-5 w-5 text-cyan-300" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]" />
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

        {/* Nav links */}
        <nav className="ml-2 hidden items-center gap-1 md:flex">
          {navLinks.map((l) => {
            const active = l.href === "/" ? isMap : pathname.startsWith(l.href);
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

        {/* Global search */}
        <div className="relative ml-auto w-full max-w-md flex-1 md:flex-none">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            ref={(el) => {
              searchInput.current = el;
              if (searchRef) searchRef.current = el;
            }}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setShowSearch(true);
            }}
            onFocus={() => setShowSearch(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowSearch(false);
            }}
            placeholder="Buscar organización, sucursal o país…  (Ctrl K)"
            className="w-full rounded-full glass px-9 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/50 focus:shadow-[0_0_18px_rgba(34,211,238,0.25)] focus:outline-none"
          />
          {showSearch && (
            <SearchDropdown
              q={q}
              setQ={setQ}
              inputRef={searchInput}
              onPick={(t) => {
                setQ("");
                setShowSearch(false);
                onNavigateTarget?.(t);
              }}
              onClose={() => setShowSearch(false)}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          {user && <NotificationsBell />}

          {loading ? (
            <div className="h-9 w-9 animate-pulse rounded-full glass" />
          ) : user ? (
            <div ref={userMenuRef} className="relative">
              <button
                onClick={() => setUserOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full glass py-1 pr-2 pl-1 transition-all hover:border-cyan-400/40"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-500 text-[11px] font-bold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-28 truncate text-xs text-slate-200 lg:block">
                  {user.name.split(" ")[0]}
                </span>
              </button>

              {userOpen && (
                <div className="absolute top-full right-0 z-[700] mt-2 w-56 overflow-hidden rounded-2xl glass-strong shadow-2xl shadow-black/60">
                  <div className="border-b border-white/5 px-4 py-3">
                    <div className="truncate text-sm font-semibold text-slate-100">
                      {user.name}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {user.email}
                    </div>
                    <span className="mt-1.5 inline-block rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                      {ROLE_LABEL[user.role]}
                    </span>
                  </div>
                  <div className="p-1.5">
                    <Link
                      href="/organizations"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
                    >
                      <Building2 className="h-4 w-4" /> Organizaciones
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
                    >
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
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
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/40 px-4 py-2 text-xs font-semibold text-cyan-200 shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-all hover:from-cyan-500/30 hover:to-violet-500/30"
            >
              <LogIn className="h-3.5 w-3.5" /> Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
