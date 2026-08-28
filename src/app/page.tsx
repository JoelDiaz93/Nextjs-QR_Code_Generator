"use client";

import Link from "next/link";
import { Header } from "@/components/Header";
import { QrBuilder } from "@/components/QrBuilder";
import { copy } from "@/lib/i18n";
import { usePreferences } from "@/hooks/use-preferences";

export default function Home() {
  const { locale } = usePreferences();
  const t = copy[locale];
  const features = [
    ["↻", t.feature1, t.feature1d, "feature-violet"],
    ["↗", t.feature2, t.feature2d, "feature-mint"],
    ["{ }", t.feature3, t.feature3d, "feature-coral"],
  ];

  return (
    <>
      <Header />
      <main>
        <section className="container-shell grid min-h-[72vh] items-center gap-12 py-14 lg:grid-cols-[1.03fr_.97fr] lg:py-20">
          <div>
            <div className="hero-badge">● {t.heroBadge}</div>
            <h1 className="mt-5 max-w-3xl text-5xl font-black leading-[1.02] tracking-[-.045em] sm:text-6xl lg:text-7xl">
              {t.heroTitleA}<br />
              <span className="text-gradient">{t.heroTitleB}</span>
            </h1>
            <p className="muted mt-6 max-w-2xl text-lg leading-8">{t.heroDescription}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#builder" className="primary-button !w-auto !px-5">{t.heroPrimary} →</Link>
              <Link href="/register" className="secondary-button !px-5">{locale === "es" ? "Crear cuenta gratis" : "Create free account"}</Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-5 text-xs font-bold muted">
              <span>✓ {locale === "es" ? "QR estáticos sin cuenta" : "Static QR without account"}</span>
              <span>✓ {locale === "es" ? "Destino editable" : "Editable destination"}</span>
              <span>✓ Analytics</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div className="hero-orbit hero-orbit-one" />
            <div className="hero-orbit hero-orbit-two" />
            <div className="card relative overflow-hidden rounded-[2.4rem] p-5 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-[.15em] text-[var(--brand)]">QRFlow Pulse</div>
                  <strong className="mt-1 block">{locale === "es" ? "Campaña Quito · Semana 3" : "Quito campaign · Week 3"}</strong>
                </div>
                <span className="live-pill">LIVE</span>
              </div>
              <div className="mt-7 grid grid-cols-3 gap-3">
                {[["4.8K", "Scans"], ["62%", "Mobile"], ["+18%", locale === "es" ? "Crecimiento" : "Growth"]].map(([value, label]) => (
                  <div key={label} className="metric-tile">
                    <div className="text-2xl font-black">{value}</div>
                    <div className="muted mt-1 text-xs">{label}</div>
                  </div>
                ))}
              </div>
              <div className="chart-surface mt-6 flex h-44 items-end gap-2 p-5">
                {[35, 58, 42, 75, 60, 92, 78, 110, 96, 130, 118, 145].map((height, index) => (
                  <div key={index} style={{ height }} className={`chart-bar ${index > 8 ? "chart-bar-accent" : ""}`} />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs muted">
                <span>{locale === "es" ? "Últimos 12 días" : "Last 12 days"}</span>
                <span className="font-bold text-[var(--success)]">↗ 18.4%</span>
              </div>
            </div>
          </div>
        </section>

        <QrBuilder />

        <section className="container-shell pb-24">
          <div className="section-kicker">QRFlow Toolkit</div>
          <h2 className="mt-3 mb-8 text-3xl font-black tracking-tight">{t.featuresTitle}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map(([icon, title, description, variant]) => (
              <article key={title} className={`feature-card ${variant}`}>
                <div className="feature-icon">{icon}</div>
                <h3 className="text-xl font-black">{title}</h3>
                <p className="muted mt-3 text-sm leading-6">{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-[var(--border)] py-8 text-center text-sm muted">{t.footer}</footer>
    </>
  );
}
