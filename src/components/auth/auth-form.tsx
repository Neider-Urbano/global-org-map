"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2, Lock, Mail, Moon, Sun, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth, useLanguage, useTheme } from "@/components/providers";
import { APP_NAME, APP_TAGLINE } from "@/constants";
import OrbitaMark from "@/components/shared/orbita-mark";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/map";
  return value;
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin && name.trim().length < 2) {
      setError(t("auth", "errNameLength"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(t("auth", "errEmailInvalid"));
      return;
    }
    if (password.length < (isLogin ? 1 : 6)) {
      setError(isLogin ? t("auth", "errPasswordRequired") : t("auth", "errPasswordLength"));
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
        toast.success(t("auth", "welcomeBack"));
      } else {
        await register(name, email, password);
        toast.success(t("auth", "accountCreated"));
      }
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth", "unexpectedError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid-bg relative min-h-screen w-full place-items-center overflow-hidden bg-[var(--app-bg)] px-4 py-12">
      {/* Glow blobs */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-cyan-400/5 blur-[120px]" />

      {/* Language + theme toggles */}
      <div className="absolute top-4 right-4 flex items-center gap-1">
        <button
          onClick={() => setLang(lang === "es" ? "en" : "es")}
          className="rounded-full px-2.5 py-1.5 font-mono text-[11px] font-semibold tracking-wide text-[var(--app-text-dim)] transition-colors hover:text-[var(--app-text)]"
          aria-label="Cambiar idioma / Switch language"
        >
          {lang === "es" ? "ES" : "EN"}
        </button>
        <button
          onClick={toggleTheme}
          className="grid h-8 w-8 place-items-center rounded-full text-[var(--app-text-dim)] transition-colors hover:text-[var(--app-text)]"
          aria-label="Cambiar tema / Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>

      <div className="relative w-full max-w-sm">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-violet-500/25 shadow-[0_0_30px_rgba(34,211,238,0.35)]">
            <OrbitaMark className="h-7 w-7" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]" />
          </span>
          <h1 className="font-heading mt-3 text-xl font-bold text-[var(--app-text)]">{APP_NAME}</h1>
          <p className="text-xs tracking-widest text-cyan-600 uppercase dark:text-cyan-400/80">
            {APP_TAGLINE}
          </p>
        </div>

        <div className="glass-strong rounded-2xl p-6 shadow-2xl shadow-black/10 dark:shadow-black/50">
          <h2 className="mb-5 text-lg font-bold text-[var(--app-text)]">
            {isLogin ? t("auth", "login") : t("auth", "register")}
          </h2>

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--app-text-dim)]">
                  <User className="h-3 w-3" /> {t("auth", "fullName")}
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("auth", "namePlaceholder")}
                  className="input-dark"
                  autoComplete="name"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--app-text-dim)]">
                <Mail className="h-3 w-3" /> {t("auth", "email")}
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@empresa.com"
                className="input-dark"
                autoComplete="email"
              />
            </label>

            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--app-text-dim)]">
                <Lock className="h-3 w-3" /> {t("auth", "password")}
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? t("auth", "passwordPlaceholderLogin") : t("auth", "passwordPlaceholderRegister")}
                className="input-dark"
                autoComplete={isLogin ? "current-password" : "new-password"}
              />
            </label>

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/30 to-violet-500/30 border border-cyan-400/40 py-2.5 text-sm font-semibold text-cyan-700 shadow-[0_0_18px_rgba(34,211,238,0.2)] transition-all hover:from-cyan-500/40 hover:to-violet-500/40 disabled:opacity-50 dark:text-cyan-100"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLogin ? t("auth", "submitLogin") : t("auth", "submitRegister")}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[var(--app-text-faint)]">
            {isLogin ? t("auth", "noAccount") : t("auth", "hasAccount")}{" "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="font-semibold text-cyan-600 hover:text-cyan-700 dark:text-cyan-400 dark:hover:text-cyan-300"
            >
              {isLogin ? t("auth", "signUp") : t("auth", "signIn")}
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/map"
            className="inline-flex items-center gap-1 text-xs text-[var(--app-text-faint)] transition-colors hover:text-cyan-600 dark:hover:text-cyan-300"
          >
            <ArrowLeft className="h-3 w-3" /> {t("auth", "backToMap")}
          </Link>
        </div>
      </div>
    </div>
  );
}
