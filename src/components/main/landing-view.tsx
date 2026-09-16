"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Code2,
  LayoutDashboard,
  LogIn,
  Map as MapIcon,
  Menu,
  Moon,
  Network,
  Radar,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers";
import { APP_NAME } from "@/constants";
import OrbitaMark from "@/components/shared/orbita-mark";

type Lang = "es" | "en";
type Theme = "dark" | "light";

interface Dict {
  nav: { features: string; how: string; login: string; register: string; goToMap: string };
  eyebrow: string;
  heroTitle: [string, string, string];
  heroBody: string;
  useCases: string[];
  ctaPrimary: string;
  ctaSecondary: string;
  tags: [string, string, string];
  featuresEyebrow: string;
  featuresTitle: string;
  features: { title: string; desc: string }[];
  howEyebrow: string;
  howTitle: string;
  steps: { n: string; title: string; desc: string }[];
  finalTitle: string;
  finalBody: string;
  finalCta: string;
  footerTag: string;
}

const DICT: Record<Lang, Dict> = {
  es: {
    nav: {
      features: "Funciones",
      how: "Cómo funciona",
      login: "Iniciar sesión",
      register: "Crear cuenta",
      goToMap: "Ir al mapa",
    },
    eyebrow: "Monitoreo geográfico en vivo",
    heroTitle: ["Un mapa ", "vivo", " de tu organización."],
    heroBody: "Ubicá cada sede, sucursal y equipo en un mapa interactivo mundial. Pensado para",
    useCases: [
      "empresas multinacionales",
      "redes de franquicias",
      "ONGs con presencia global",
      "instituciones con múltiples sedes",
    ],
    ctaPrimary: "Ver el mapa en vivo",
    ctaSecondary: "Crear cuenta gratis",
    tags: ["Sedes y sucursales", "Roles y permisos", "Mapas embebibles"],
    featuresEyebrow: "Funciones",
    featuresTitle: "Todo lo que necesitás para ver tu organización en un mapa.",
    features: [
      {
        title: "Mapa interactivo mundial",
        desc: "Cada organización, sede y sucursal ubicada con precisión sobre un mapa que reacciona en tiempo real.",
      },
      {
        title: "Sedes y sucursales conectadas",
        desc: "Visualizá la relación entre una casa matriz y todas sus sucursales, activas o inactivas, de un vistazo.",
      },
      {
        title: "Panel con métricas",
        desc: "Total de organizaciones, países cubiertos y tendencias de crecimiento en un dashboard aparte.",
      },
      {
        title: "Mapas embebibles",
        desc: "Generá un iframe del mapa de una organización puntual para integrarlo en cualquier sitio externo.",
      },
    ],
    howEyebrow: "Cómo funciona",
    howTitle: "De cero a tu organización en el mapa, en tres pasos.",
    steps: [
      { n: "01", title: "Creá tu cuenta", desc: "Registrate en segundos — sin tarjeta, sin instalaciones." },
      {
        n: "02",
        title: "Agregá tu organización",
        desc: "Cargá la sede principal y cada sucursal con su ubicación exacta.",
      },
      {
        n: "03",
        title: "Compartí el mapa",
        desc: "Mostralo en el panel público o embebelo en tu propio sitio web.",
      },
    ],
    finalTitle: "¿Listo para ver tu organización en el mapa?",
    finalBody: "Registrate gratis y cargá tu primera sede en menos de un minuto.",
    finalCta: "Crear cuenta gratis",
    footerTag: "Centro de Monitoreo Geográfico",
  },
  en: {
    nav: {
      features: "Features",
      how: "How it works",
      login: "Sign in",
      register: "Create account",
      goToMap: "Go to map",
    },
    eyebrow: "Live geographic monitoring",
    heroTitle: ["A ", "living", " map of your organization."],
    heroBody: "Locate every headquarters, branch and team on an interactive world map. Built for",
    useCases: [
      "multinational companies",
      "franchise networks",
      "NGOs with global reach",
      "institutions with multiple locations",
    ],
    ctaPrimary: "See the live map",
    ctaSecondary: "Create a free account",
    tags: ["Sites & branches", "Roles & permissions", "Embeddable maps"],
    featuresEyebrow: "Features",
    featuresTitle: "Everything you need to see your organization on a map.",
    features: [
      {
        title: "Interactive world map",
        desc: "Every organization, headquarters and branch pinpointed with precision on a map that updates in real time.",
      },
      {
        title: "Connected sites & branches",
        desc: "Visualize the relationship between a head office and every branch, active or inactive, at a glance.",
      },
      {
        title: "Dashboard with metrics",
        desc: "Total organizations, countries covered and growth trends in a separate dashboard.",
      },
      {
        title: "Embeddable maps",
        desc: "Generate an iframe for a single organization's map to embed on any external site.",
      },
    ],
    howEyebrow: "How it works",
    howTitle: "From zero to your organization on the map, in three steps.",
    steps: [
      { n: "01", title: "Create your account", desc: "Sign up in seconds — no card, nothing to install." },
      {
        n: "02",
        title: "Add your organization",
        desc: "Load your headquarters and every branch with its exact location.",
      },
      {
        n: "03",
        title: "Share the map",
        desc: "Show it on the public dashboard or embed it on your own website.",
      },
    ],
    finalTitle: "Ready to see your organization on the map?",
    finalBody: "Sign up for free and add your first location in under a minute.",
    finalCta: "Create a free account",
    footerTag: "Geographic Monitoring Center",
  },
};

const FEATURE_ICONS = [MapIcon, Network, LayoutDashboard, Code2] as const;

function useCyclingWord(words: string[], typeSpeed = 42, holdMs = 1600, deleteSpeed = 26) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setText("");
      setIndex(0);
      setDeleting(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [words]);

  useEffect(() => {
    const word = words[index % words.length] ?? "";
    let timer: ReturnType<typeof setTimeout>;

    if (!deleting) {
      if (text.length < word.length) {
        timer = setTimeout(() => setText(word.slice(0, text.length + 1)), typeSpeed);
      } else {
        timer = setTimeout(() => setDeleting(true), holdMs);
      }
    } else if (text.length > 0) {
      timer = setTimeout(() => setText(word.slice(0, text.length - 1)), deleteSpeed);
    } else {
      timer = setTimeout(() => {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      }, 0);
    }

    return () => clearTimeout(timer);
  }, [text, deleting, index, words, typeSpeed, holdMs, deleteSpeed]);

  return text;
}

function useSpotlight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function handle(e: MouseEvent) {
      const rect = el!.getBoundingClientRect();
      el!.style.setProperty("--spot-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
      el!.style.setProperty("--spot-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
    }
    el.addEventListener("mousemove", handle);
    return () => el.removeEventListener("mousemove", handle);
  }, []);

  return ref;
}

function usePersistentState<T extends string>(key: string, initial: T, valid: readonly T[]) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(key);
        if (saved && (valid as readonly string[]).includes(saved)) setValue(saved as T);
      } catch {
        // localStorage no disponible (SSR, modo privado, etc.) — se queda con el default
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [key, valid]);

  const update = (v: T) => {
    setValue(v);
    try {
      localStorage.setItem(key, v);
    } catch {
      // no-op
    }
  };

  return [value, update] as const;
}

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-up ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function HeroConstellation({ theme }: { theme: Theme }) {
  const light = theme === "light";
  const satellites: { x: number; y: number; inactive?: boolean }[] = [
    { x: 96, y: 88 },
    { x: 362, y: 56 },
    { x: 404, y: 188 },
    { x: 338, y: 322 },
    { x: 148, y: 338, inactive: true },
    { x: 56, y: 216 },
    { x: 252, y: 54 },
  ];
  const ambient = [
    [26, 46], [452, 76], [424, 344], [34, 362], [232, 384], [472, 222], [16, 190],
  ];

  return (
    <svg
      viewBox="0 0 480 400"
      className="h-full w-full"
      role="img"
      aria-label="Constelación de sedes conectadas en un mapa"
    >
      <defs>
        <radialGradient id="hqGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(0.85 0.12 190)" stopOpacity={light ? 0.55 : 0.9} />
          <stop offset="100%" stopColor="oklch(0.78 0.13 215)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {ambient.map(([x, y], i) => (
        <circle
          key={`amb-${i}`}
          cx={x}
          cy={y}
          r={2.2}
          fill={light ? "oklch(0.55 0.08 220 / 0.4)" : "oklch(0.7 0.06 220 / 0.35)"}
          className="anim-float"
          style={{ animationDelay: `${i * 0.4}s` }}
        />
      ))}

      {satellites.map((s, i) => (
        <line
          key={`line-${i}`}
          x1={240}
          y1={190}
          x2={s.x}
          y2={s.y}
          stroke={
            s.inactive
              ? light
                ? "oklch(0.6 0.02 240 / 0.4)"
                : "oklch(0.5 0.02 240 / 0.35)"
              : "oklch(0.6 0.13 215 / 0.6)"
          }
          strokeWidth={1.2}
          className={s.inactive ? "" : "link-dash"}
        />
      ))}

      <circle cx={240} cy={190} r={70} fill="url(#hqGlow)" opacity={0.25} />

      {satellites.map((s, i) => (
        <g key={`sat-${i}`}>
          <circle
            cx={s.x}
            cy={s.y}
            r={9}
            fill="none"
            stroke={s.inactive ? "oklch(0.55 0.02 240 / 0.6)" : "oklch(0.6 0.13 215 / 0.75)"}
            strokeWidth={1}
            className={s.inactive ? "" : "anim-pulse-ring"}
            style={{ transformOrigin: `${s.x}px ${s.y}px`, transformBox: "view-box" }}
          />
          <circle
            cx={s.x}
            cy={s.y}
            r={5}
            fill={s.inactive ? "oklch(0.5 0.02 240)" : "oklch(0.72 0.15 200)"}
            stroke={light ? "oklch(0.3 0.05 200)" : "oklch(0.95 0.05 180)"}
            strokeWidth={1}
          />
        </g>
      ))}

      <circle
        cx={240}
        cy={190}
        r={22}
        fill="none"
        stroke="oklch(0.7 0.13 190 / 0.9)"
        strokeWidth={1.5}
        className="anim-pulse-ring"
        style={{ transformOrigin: "240px 190px", transformBox: "view-box" }}
      />
      <circle
        cx={240}
        cy={190}
        r={14}
        fill={light ? "oklch(0.95 0.02 230)" : "oklch(0.22 0.05 230)"}
        stroke="oklch(0.65 0.13 190)"
        strokeWidth={1.5}
      />
      <circle cx={240} cy={190} r={5} fill="oklch(0.55 0.14 195)" />
    </svg>
  );
}

function ThemeLangToggle({
  theme,
  setTheme,
  lang,
  setLang,
}: {
  theme: Theme;
  setTheme: (t: Theme) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => setLang(lang === "es" ? "en" : "es")}
        className="rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide text-[var(--l-text-dim)] transition-colors hover:text-[var(--l-text)]"
        aria-label="Cambiar idioma / Switch language"
        title="ES / EN"
      >
        {lang === "es" ? "ES" : "EN"}
      </button>
      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="grid h-8 w-8 place-items-center rounded-full text-[var(--l-text-dim)] transition-colors hover:text-[var(--l-text)]"
        aria-label="Cambiar tema / Toggle theme"
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
}

function MarketingNav({
  t,
  theme,
  setTheme,
  lang,
  setLang,
}: {
  t: Dict;
  theme: Theme;
  setTheme: (t: Theme) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
}) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-[60] px-4 pt-4">
      <div className="pointer-events-auto flex items-center justify-between rounded-2xl landing-glass-strong px-4 py-2.5 shadow-xl shadow-black/10 sm:px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-500/30 to-violet-500/30 border border-cyan-400/40 shadow-[0_0_16px_rgba(34,211,238,0.35)]">
            <OrbitaMark className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)]" />
          </span>
          <span className="hidden sm:block">
            <span className="block font-heading text-sm leading-tight font-bold text-[var(--l-text)]">
              {APP_NAME}
            </span>
            <span className="block text-[10px] leading-tight tracking-widest text-cyan-500 uppercase">
              {t.footerTag}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <a
            href="#funciones"
            className="rounded-full px-3 py-1.5 text-xs font-medium text-[var(--l-text-dim)] transition-colors hover:text-[var(--l-text)]"
          >
            {t.nav.features}
          </a>
          <a
            href="#como-funciona"
            className="rounded-full px-3 py-1.5 text-xs font-medium text-[var(--l-text-dim)] transition-colors hover:text-[var(--l-text)]"
          >
            {t.nav.how}
          </a>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeLangToggle theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />
          <span className="h-5 w-px bg-[var(--l-border)]" />
          {!loading && user ? (
            <Link
              href="/map"
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/40 px-4 py-2 text-xs font-semibold text-[var(--l-accent-text)] shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-all hover:from-cyan-500/30 hover:to-violet-500/30"
            >
              <MapIcon className="h-3.5 w-3.5" /> {t.nav.goToMap}
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[var(--l-text-dim)] transition-colors hover:text-[var(--l-text)]"
              >
                <LogIn className="h-3.5 w-3.5" /> {t.nav.login}
              </Link>
              <Link
                href="/register"
                className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/40 px-4 py-2 text-xs font-semibold text-[var(--l-accent-text)] shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-all hover:from-cyan-500/30 hover:to-violet-500/30"
              >
                <UserPlus className="h-3.5 w-3.5" /> {t.nav.register}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeLangToggle theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />
          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 place-items-center rounded-full text-[var(--l-text)]"
            aria-label="Abrir menú"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-[55] bg-[var(--l-overlay-bg)] backdrop-blur-md transition-opacity duration-300 md:hidden ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex h-full flex-col items-start justify-center gap-6 px-10">
          <a href="#funciones" onClick={() => setOpen(false)} className="text-2xl font-medium text-[var(--l-text)]">
            {t.nav.features}
          </a>
          <a href="#como-funciona" onClick={() => setOpen(false)} className="text-2xl font-medium text-[var(--l-text)]">
            {t.nav.how}
          </a>
          {!loading && user ? (
            <Link href="/map" onClick={() => setOpen(false)} className="text-2xl font-medium text-cyan-500">
              {t.nav.goToMap}
            </Link>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)} className="text-2xl font-medium text-[var(--l-text)]">
                {t.nav.login}
              </Link>
              <Link href="/register" onClick={() => setOpen(false)} className="text-2xl font-medium text-cyan-500">
                {t.nav.register}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default function LandingView() {
  const { user, loading } = useAuth();
  const spotlightRef = useSpotlight();
  const [theme, setTheme] = usePersistentState<Theme>("gom_theme", "dark", ["dark", "light"] as const);
  const [lang, setLang] = usePersistentState<Lang>("gom_lang", "es", ["es", "en"] as const);
  const t = DICT[lang];
  const cyclingWord = useCyclingWord(t.useCases);

  return (
    <div className="landing-root relative w-full overflow-x-hidden bg-[var(--l-bg)] text-[var(--l-text)]" data-theme={theme}>
      <MarketingNav t={t} theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />

      {/* Hero */}
      <section
        ref={spotlightRef}
        className="landing-spotlight relative flex min-h-screen w-full items-center overflow-hidden px-5 pt-28 pb-16 sm:px-8 md:px-10"
      >
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-2">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full landing-glass px-3 py-1.5 text-[11px] tracking-widest text-[var(--l-accent-text)] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,1)] anim-blink" />
              {t.eyebrow}
            </div>

            <h1 className="font-heading text-[clamp(2.2rem,6vw,3.8rem)] leading-[1.05] font-bold tracking-tight text-balance">
              {t.heroTitle[0]}
              <span className="neon-text">{t.heroTitle[1]}</span>
              {t.heroTitle[2]}
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-[var(--l-text-dim)] sm:text-lg">
              {t.heroBody}{" "}
              <span className="text-[var(--l-accent-text)]">
                {cyclingWord}
                <span
                  className="ml-[2px] inline-block h-[1.1em] w-[2px] translate-y-[2px] bg-cyan-500 align-middle"
                  style={{ animation: "marker-blink 1s step-end infinite" }}
                />
              </span>
              .
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/map"
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,0.35)] transition-transform hover:scale-[1.03]"
              >
                <MapIcon className="h-4 w-4" /> {t.ctaPrimary}
              </Link>
              {!loading && !user && (
                <Link
                  href="/register"
                  className="flex items-center gap-2 rounded-full border border-[var(--l-border)] px-6 py-3 text-sm font-semibold text-[var(--l-text-dim)] transition-colors hover:border-cyan-400/50 hover:text-[var(--l-text)]"
                >
                  <UserPlus className="h-4 w-4" /> {t.ctaSecondary}
                </Link>
              )}
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--l-text-faint)]">
              <span className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-cyan-500" /> {t.tags[0]}
              </span>
              <span className="flex items-center gap-1.5">
                <LayoutDashboard className="h-3.5 w-3.5 text-cyan-500" /> {t.tags[1]}
              </span>
              <span className="flex items-center gap-1.5">
                <Code2 className="h-3.5 w-3.5 text-cyan-500" /> {t.tags[2]}
              </span>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md md:max-w-none">
            <HeroConstellation theme={theme} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="funciones" className="relative px-5 py-20 sm:px-8 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="mb-2 text-xs font-semibold tracking-widest text-[var(--l-accent-text)] uppercase">
              {t.featuresEyebrow}
            </p>
            <h2 className="font-heading max-w-xl text-3xl font-bold text-balance sm:text-4xl">
              {t.featuresTitle}
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.features.map((f, i) => {
              const Icon = FEATURE_ICONS[i];
              return (
                <Reveal key={f.title} delay={i * 80}>
                  <div className="h-full rounded-2xl landing-glass p-6 transition-transform hover:-translate-y-1">
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-[var(--l-accent-text)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[var(--l-text)]">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--l-text-dim)]">{f.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="relative px-5 py-20 sm:px-8 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className="mb-2 text-xs font-semibold tracking-widest text-[var(--l-accent-text)] uppercase">
              {t.howEyebrow}
            </p>
            <h2 className="font-heading max-w-xl text-3xl font-bold text-balance sm:text-4xl">{t.howTitle}</h2>
          </Reveal>

          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {t.steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 100}>
                <div className="relative">
                  <span className="neon-text font-heading text-5xl font-bold">{s.n}</span>
                  <h3 className="mt-3 text-lg font-semibold text-[var(--l-text)]">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--l-text-dim)]">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative px-5 py-24 sm:px-8 md:px-10">
        <Reveal className="mx-auto max-w-3xl text-center">
          <div className="rounded-3xl landing-glass-strong px-8 py-14 sm:px-14">
            <Radar className="mx-auto mb-5 h-8 w-8 text-cyan-500" />
            <h2 className="font-heading text-2xl font-bold text-balance sm:text-3xl">{t.finalTitle}</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[var(--l-text-dim)]">{t.finalBody}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={!loading && user ? "/map" : "/register"}
                className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(34,211,238,0.35)] transition-transform hover:scale-[1.03]"
              >
                <MapIcon className="h-4 w-4" />
                {!loading && user ? t.nav.goToMap : t.finalCta}
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-[var(--l-border)] px-5 py-8 sm:px-8 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-xs text-[var(--l-text-faint)] sm:flex-row">
          <div className="flex items-center gap-2">
            <OrbitaMark className="h-4 w-4" />
            <span className="font-heading">{APP_NAME}</span>
          </div>
          <p>
            © {new Date().getFullYear()} {APP_NAME} · {t.footerTag}
          </p>
        </div>
      </footer>
    </div>
  );
}
