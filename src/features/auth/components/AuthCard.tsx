"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ApiError } from "@/shared/api/http-client";
import { usePreferences } from "@/hooks/use-preferences";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { normalizeEmail, validateRegistration, type RegistrationValidationError } from "@/features/auth/domain/auth-validation";

type AuthMode = "login" | "register";

export function AuthCard({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const { locale } = usePreferences();
  const { signIn, signUp, isAuthenticated, isReady } = useAuth();
  const es = locale === "es";
  const registering = mode === "register";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isReady && isAuthenticated) router.replace("/dashboard");
  }, [isAuthenticated, isReady, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (registering) {
      const validation = validateRegistration({ email, password, confirmPassword });
      if (validation) {
        const messages: Record<RegistrationValidationError, string> = {
          INVALID_EMAIL: es ? "Ingresa un email válido." : "Enter a valid email.",
          PASSWORD_TOO_SHORT: es ? "La contraseña debe tener al menos 8 caracteres." : "Password must contain at least 8 characters.",
          PASSWORD_MISMATCH: es ? "Las contraseñas no coinciden." : "Passwords do not match.",
        };
        setError(messages[validation]);
        return;
      }
    }

    setSubmitting(true);

    try {
      const credentials = { email: normalizeEmail(email), password };
      if (registering) await signUp(credentials);
      else await signIn(credentials);

      router.replace("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? cause.message
          : es
            ? "No pudimos conectar con QRFlow. Intenta nuevamente."
            : "We could not connect to QRFlow. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <section className="auth-showcase">
        <Link href="/" className="inline-flex items-center gap-2 font-black tracking-tight text-white">
          <span className="logo-mark logo-mark-light">Q</span>
          <span className="text-xl">QRFlow</span>
        </Link>
        <div className="mt-auto max-w-md">
          <div className="auth-kicker">{registering ? (es ? "EMPIEZA GRATIS" : "START FREE") : (es ? "BIENVENIDO" : "WELCOME BACK")}</div>
          <h1 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
            {registering
              ? es
                ? "Tu próxima campaña empieza con un scan."
                : "Your next campaign starts with a scan."
              : es
                ? "Tus QR siguen trabajando mientras tú avanzas."
                : "Your QR codes keep working while you move forward."}
          </h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/80">
            {registering
              ? es
                ? "Crea QR dinámicos, cambia destinos y observa el rendimiento desde un solo lugar."
                : "Create dynamic QR codes, change destinations and track performance from one place."
              : es
                ? "Retoma tus códigos, revisa scans y actualiza destinos sin volver a imprimir."
                : "Resume your codes, review scans and update destinations without reprinting."}
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3 text-center text-xs font-bold">
            <div className="auth-stat"><strong>∞</strong><span>{es ? "Cambios" : "Edits"}</span></div>
            <div className="auth-stat"><strong>302</strong><span>Redirect</span></div>
            <div className="auth-stat"><strong>Live</strong><span>Analytics</span></div>
          </div>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="w-full max-w-md">
          <div className="mb-8 flex rounded-2xl bg-[var(--surface-2)] p-1">
            <Link
              href="/login"
              className={`auth-mode-tab ${!registering ? "auth-mode-tab-active" : ""}`}
            >
              {es ? "Iniciar sesión" : "Sign in"}
            </Link>
            <Link
              href="/register"
              className={`auth-mode-tab ${registering ? "auth-mode-tab-active auth-mode-tab-register" : ""}`}
            >
              {es ? "Crear cuenta" : "Create account"}
            </Link>
          </div>

          <div className={`auth-badge ${registering ? "auth-badge-register" : ""}`}>
            {registering ? (es ? "NUEVA CUENTA" : "NEW ACCOUNT") : (es ? "TU ESPACIO" : "YOUR SPACE")}
          </div>
          <h2 className="mt-4 text-4xl font-black tracking-tight">
            {registering ? (es ? "Crea tu cuenta" : "Create your account") : (es ? "Bienvenido de vuelta" : "Welcome back")}
          </h2>
          <p className="muted mt-3 leading-7">
            {registering
              ? es
                ? "Empieza gratis. Tus QR estáticos no requieren cuenta y los dinámicos quedarán vinculados a tu perfil."
                : "Start free. Static QR codes need no account; dynamic ones stay linked to your profile."
              : es
                ? "Ingresa para administrar QR dinámicos, destinos y analítica."
                : "Sign in to manage dynamic QR codes, destinations and analytics."}
          </p>

          <form onSubmit={submit} className="mt-8 grid gap-5">
            <label className="field-label">
              Email
              <input
                data-testid="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field-input"
                placeholder="tu@email.com"
              />
            </label>

            <label className="field-label">
              {es ? "Contraseña" : "Password"}
              <input
                data-testid="auth-password"
                type="password"
                autoComplete={registering ? "new-password" : "current-password"}
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field-input"
                placeholder="••••••••"
              />
            </label>

            {registering && (
              <label className="field-label">
                {es ? "Confirmar contraseña" : "Confirm password"}
                <input
                  data-testid="auth-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="field-input"
                  placeholder="••••••••"
                />
              </label>
            )}

            {error && (
              <div className="alert-error" role="alert" aria-live="polite">
                {error}
              </div>
            )}

            <button
              data-testid="auth-submit"
              disabled={submitting}
              className={`primary-button ${registering ? "primary-button-coral" : ""}`}
            >
              {submitting
                ? es
                  ? "Procesando…"
                  : "Working…"
                : registering
                  ? es
                    ? "Crear mi cuenta y entrar"
                    : "Create account and continue"
                  : es
                    ? "Entrar a mi dashboard"
                    : "Open my dashboard"}
            </button>
          </form>

          <p className="muted mt-6 text-center text-sm">
            {registering ? (es ? "¿Ya tienes cuenta?" : "Already have an account?") : (es ? "¿Aún no tienes cuenta?" : "New to QRFlow?")} {" "}
            <Link href={registering ? "/login" : "/register"} className="font-bold text-[var(--brand)] underline-offset-4 hover:underline">
              {registering ? (es ? "Inicia sesión" : "Sign in") : (es ? "Créala gratis" : "Create one free")}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
