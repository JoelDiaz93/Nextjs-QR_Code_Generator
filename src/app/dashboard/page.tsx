"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { usePreferences } from "@/hooks/use-preferences";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { analyticsService } from "@/features/analytics/services/analytics-service";
import type { AnalyticsOverview } from "@/features/analytics/types/analytics";

const emptyOverview: AnalyticsOverview = {
  totalQrCodes: 0,
  totalScans: 0,
  scansLast30Days: 0,
  topCountry: "—",
  dailyScans: [],
  topQrCodes: [],
};

type Status = "loading" | "ready" | "error";

export default function DashboardPage() {
  const router = useRouter();
  const { locale } = usePreferences();
  const { isAuthenticated, isReady, session } = useAuth();
  const es = locale === "es";
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<AnalyticsOverview>(emptyOverview);

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    analyticsService
      .overview()
      .then((overview) => {
        if (cancelled) return;
        setData(overview);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isReady, router]);

  const max = useMemo(() => Math.max(...data.dailyScans.map((point) => point.count), 1), [data.dailyScans]);
  const metrics = [
    [data.totalQrCodes, es ? "Códigos QR" : "QR Codes", "#6558ff"],
    [data.totalScans.toLocaleString(), es ? "Scans totales" : "Total scans", "#22c7b8"],
    [data.scansLast30Days.toLocaleString(), es ? "Últimos 30 días" : "Last 30 days", "#ff7892"],
    [data.topCountry, es ? "País principal" : "Top country", "#ffb44d"],
  ] as const;

  if (!isReady || !isAuthenticated) {
    return (
      <>
        <Header />
        <main className="container-shell dashboard-shell">
          <div className="dashboard-card grid min-h-72 place-items-center p-8 text-center">
            <div>
              <div className="mx-auto h-10 w-10 animate-pulse rounded-2xl bg-[var(--brand-soft)]" />
              <p className="muted mt-4 text-sm">{es ? "Preparando tu espacio…" : "Preparing your workspace…"}</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="container-shell dashboard-shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="section-kicker">QRFlow Analytics</div>
            <h1 className="mt-2 text-4xl font-black tracking-tight">Dashboard</h1>
            <p className="muted mt-2">
              {es ? `Hola ${session?.email.split("@")[0]}. Este es el rendimiento real de tus QR.` : `Hi ${session?.email.split("@")[0]}. This is the real performance of your QR codes.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/dashboard/qrcodes" className="secondary-button">{es ? "Administrar QR" : "Manage QR"}</Link>
            <Link href="/#builder" className="primary-button !w-auto !px-4 !py-2.5">+ {es ? "Nuevo QR" : "New QR"}</Link>
          </div>
        </div>

        {status === "error" && (
          <div className="alert-error mt-7">
            {es ? "No se pudo cargar la analítica. Verifica que la API siga activa." : "Analytics could not be loaded. Check that the API is still running."}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(([value, label, color]) => (
            <div key={label} className="dashboard-card dashboard-metric">
              <div className="mb-3 h-2 w-10 rounded-full" style={{ background: color }} />
              <div className="text-3xl font-black">{status === "loading" ? "…" : value}</div>
              <div className="muted mt-2 text-sm">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_.65fr]">
          <section className="dashboard-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-black">{es ? "Actividad de scans" : "Scan activity"}</h2>
              <span className="muted text-xs">{es ? "Últimos 12 días" : "Last 12 days"}</span>
            </div>

            {status === "ready" && data.dailyScans.some((item) => item.count > 0) ? (
              <div className="mt-8 flex h-64 items-end gap-2">
                {data.dailyScans.map((item, index) => (
                  <div key={item.date} className="group flex flex-1 flex-col items-center justify-end gap-2">
                    <span className="hidden text-[10px] font-bold group-hover:block">{item.count}</span>
                    <div
                      className={`chart-bar w-full ${index > data.dailyScans.length - 4 ? "chart-bar-accent" : ""}`}
                      style={{ height: `${Math.max(10, (item.count / max) * 210)}px` }}
                    />
                    <span className="muted text-[9px]">{item.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div>
                  <div className="text-4xl">⌁</div>
                  <h3 className="mt-3 font-black">{es ? "Todavía no hay scans" : "No scans yet"}</h3>
                  <p className="muted mt-2 max-w-sm text-sm">{es ? "Cuando alguien escanee un QR dinámico, la actividad aparecerá aquí." : "When someone scans a dynamic QR code, activity will appear here."}</p>
                </div>
              </div>
            )}
          </section>

          <section className="dashboard-card p-6">
            <h2 className="font-black">{es ? "QR destacados" : "Top QR codes"}</h2>
            <div className="mt-5 grid gap-3">
              {data.topQrCodes.length > 0 ? (
                data.topQrCodes.map((qr) => (
                  <div key={qr.slug} className="flex items-center justify-between rounded-2xl bg-[var(--surface-2)] p-3">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold">{qr.name}</div>
                      <div className="muted text-xs">/{qr.slug}</div>
                    </div>
                    <strong>{qr.scans.toLocaleString()}</strong>
                  </div>
                ))
              ) : (
                <p className="muted text-sm">{es ? "Tus QR con más scans aparecerán aquí." : "Your most scanned QR codes will appear here."}</p>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
