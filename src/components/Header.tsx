"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { copy } from "@/lib/i18n";
import { usePreferences } from "@/hooks/use-preferences";
import { useAuth } from "@/features/auth/components/AuthProvider";

export function Header() {
  const router = useRouter();
  const { locale, setLocale, dark, toggleTheme } = usePreferences();
  const { session, isAuthenticated, signOut } = useAuth();
  const t = copy[locale];

  function logout() {
    signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[color:color-mix(in_srgb,var(--background)_88%,transparent)] backdrop-blur-xl">
      <div className="container-shell flex h-18 items-center justify-between gap-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-black tracking-tight" aria-label="QRFlow home">
          <span className="logo-mark">Q</span>
          <span className="text-lg">QR<span className="text-gradient">Flow</span></span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <Link href="/#builder" className="muted transition hover:text-[var(--text)]">{t.navBuilder}</Link>
          <Link href="/dashboard" className="muted transition hover:text-[var(--text)]">{t.navDashboard}</Link>
        </nav>

        <div className="flex items-center gap-2">
          <button onClick={() => setLocale(locale === "es" ? "en" : "es")} className="icon-button min-w-10 px-3" aria-label="Change language">
            {locale.toUpperCase()}
          </button>
          <button onClick={toggleTheme} className="icon-button" aria-label="Toggle theme">
            {dark ? "☀" : "☾"}
          </button>

          {isAuthenticated ? (
            <>
              <Link href="/dashboard" className="hidden rounded-xl bg-[var(--brand-soft)] px-3 py-2 text-xs font-bold text-[var(--brand)] sm:block">
                {session?.email.split("@")[0]}
              </Link>
              <button onClick={logout} className="secondary-button !px-3 !py-2 text-xs">
                {locale === "es" ? "Salir" : "Sign out"}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden px-3 py-2 text-sm font-bold text-[var(--text)] sm:block">{t.navLogin}</Link>
              <Link href="/register" className="primary-button !w-auto !px-4 !py-2 text-sm">{locale === "es" ? "Crear cuenta" : "Create account"}</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
