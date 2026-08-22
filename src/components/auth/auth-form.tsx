"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, Mail, Network, User } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin && name.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Ingresa un correo válido");
      return;
    }
    if (password.length < (isLogin ? 1 : 6)) {
      setError(isLogin ? "Ingresa tu contraseña" : "La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        await login(email, password);
        toast.success("Bienvenido de vuelta");
      } else {
        await register(name, email, password);
        toast.success("Cuenta creada correctamente");
      }
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-[#0b1120] grid-bg px-4">
      {/* Glow blobs */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[40rem] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-96 w-96 rounded-full bg-cyan-400/5 blur-[120px]" />

      <div className="relative w-full max-w-sm">
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="relative grid h-14 w-14 place-items-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/25 to-violet-500/25 shadow-[0_0_30px_rgba(34,211,238,0.35)]">
            <Network className="h-7 w-7 text-cyan-300" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]" />
          </span>
          <h1 className="mt-3 text-xl font-bold text-slate-100">Global Org Map</h1>
          <p className="text-xs tracking-widest text-cyan-400/80 uppercase">
            Centro de Monitoreo Geográfico
          </p>
        </div>

        <div className="rounded-2xl glass-strong p-6 shadow-2xl shadow-black/50">
          <h2 className="mb-5 text-lg font-bold text-slate-100">
            {isLogin ? "Iniciar sesión" : "Crear cuenta"}
          </h2>

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <label className="block">
                <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                  <User className="h-3 w-3" /> Nombre completo
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Ana Martínez"
                  className="input-dark"
                  autoComplete="name"
                />
              </label>
            )}

            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Mail className="h-3 w-3" /> Correo electrónico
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
              <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                <Lock className="h-3 w-3" /> Contraseña
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isLogin ? "••••••••" : "Mínimo 6 caracteres"}
                className="input-dark"
                autoComplete={isLogin ? "current-password" : "new-password"}
              />
            </label>

            {error && (
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500/30 to-violet-500/30 border border-cyan-400/40 py-2.5 text-sm font-semibold text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.2)] transition-all hover:from-cyan-500/40 hover:to-violet-500/40 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isLogin ? "Entrar al mapa" : "Registrarme"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">
            {isLogin ? "¿No tienes cuenta?" : "¿Ya tienes cuenta?"}{" "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="font-semibold text-cyan-400 hover:text-cyan-300"
            >
              {isLogin ? "Regístrate" : "Inicia sesión"}
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-slate-500 transition-colors hover:text-cyan-300"
          >
            <ArrowLeft className="h-3 w-3" /> Volver al mapa
          </Link>
        </div>

        <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.03] px-4 py-3 text-center">
          <p className="text-[10px] tracking-wider text-slate-500 uppercase">
            Accesos de demostración
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            admin@global.org · editor@global.org · viewer@global.org
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">contraseña: password123</p>
        </div>
      </div>
    </div>
  );
}
