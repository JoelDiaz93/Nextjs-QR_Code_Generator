"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { usePreferences } from "@/hooks/use-preferences";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { qrCodeService, type DynamicQr } from "@/features/qr-codes/services/qr-code-service";

type PageStatus = "loading" | "ready" | "error";

export default function QrCodesPage() {
  const router = useRouter();
  const { locale } = usePreferences();
  const { isAuthenticated, isReady } = useAuth();
  const es = locale === "es";
  const [items, setItems] = useState<DynamicQr[]>([]);
  const [status, setStatus] = useState<PageStatus>("loading");
  const [editing, setEditing] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftUrl, setDraftUrl] = useState("");

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    qrCodeService
      .list()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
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

  function startEdit(item: DynamicQr) {
    setEditing(item.id);
    setDraftName(item.name);
    setDraftUrl(item.targetUrl);
  }

  async function save(item: DynamicQr) {
    try {
      const updated = await qrCodeService.update(item.id, {
        name: draftName,
        targetUrl: draftUrl,
        isActive: item.isActive,
        expiresAt: item.expiresAt,
      });
      setItems((current) => current.map((candidate) => (candidate.id === updated.id ? updated : candidate)));
      setEditing(null);
    } catch {
      setStatus("error");
    }
  }

  async function toggle(item: DynamicQr) {
    try {
      const updated = await qrCodeService.update(item.id, {
        name: item.name,
        targetUrl: item.targetUrl,
        isActive: !item.isActive,
        expiresAt: item.expiresAt,
      });
      setItems((current) => current.map((candidate) => (candidate.id === updated.id ? updated : candidate)));
    } catch {
      setStatus("error");
    }
  }

  async function remove(item: DynamicQr) {
    if (!window.confirm(es ? `¿Eliminar ${item.name}?` : `Delete ${item.name}?`)) return;

    try {
      await qrCodeService.remove(item.id);
      setItems((current) => current.filter((candidate) => candidate.id !== item.id));
    } catch {
      setStatus("error");
    }
  }

  if (!isReady || !isAuthenticated) {
    return (
      <>
        <Header />
        <main className="container-shell dashboard-shell">
          <div className="dashboard-card grid min-h-72 place-items-center p-8"><span className="muted">{es ? "Validando sesión…" : "Checking session…"}</span></div>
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
            <Link href="/dashboard" className="muted text-sm">← Dashboard</Link>
            <div className="section-kicker mt-4">QRFlow Library</div>
            <h1 className="mt-2 text-4xl font-black tracking-tight">{es ? "Mis QR dinámicos" : "My dynamic QR codes"}</h1>
            <p className="muted mt-2">{es ? "Edita el destino, pausa un código o reutilízalo sin volver a imprimir." : "Edit the destination, pause a code or reuse it without reprinting."}</p>
          </div>
          <Link href="/#builder" className="primary-button !w-auto !px-4 !py-2.5">+ {es ? "Crear QR" : "Create QR"}</Link>
        </div>

        {status === "loading" && <div className="muted mt-10">{es ? "Cargando tus QR…" : "Loading your QR codes…"}</div>}
        {status === "error" && <div className="alert-error mt-8">{es ? "Ocurrió un problema al comunicarnos con la API." : "There was a problem communicating with the API."}</div>}

        {status === "ready" && (
          <div className="dashboard-card mt-8 overflow-hidden">
            {items.length === 0 ? (
              <div className="empty-state p-10">
                <div>
                  <div className="text-5xl">⌁</div>
                  <h2 className="mt-4 text-xl font-black">{es ? "Tu biblioteca está lista" : "Your library is ready"}</h2>
                  <p className="muted mt-2 text-sm">{es ? "Crea tu primer QR dinámico desde el builder." : "Create your first dynamic QR code from the builder."}</p>
                  <Link href="/#builder" className="primary-button mt-5 inline-block !w-auto !px-5">{es ? "Crear primer QR" : "Create first QR"}</Link>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border)]">
                {items.map((item) => (
                  <article key={item.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_1.4fr_auto] lg:items-center">
                    <div>
                      {editing === item.id ? (
                        <input value={draftName} onChange={(event) => setDraftName(event.target.value)} className="field-input field-input-compact" />
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="font-black">{item.name}</div>
                            <span className={`status-pill ${item.isActive ? "status-active" : "status-paused"}`}>
                              {item.isActive ? (es ? "Activo" : "Active") : (es ? "Pausado" : "Paused")}
                            </span>
                          </div>
                          <div className="muted mt-1 text-xs">/{item.slug}</div>
                        </>
                      )}
                    </div>

                    <div className="min-w-0">
                      {editing === item.id ? (
                        <input value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} className="field-input field-input-compact" />
                      ) : (
                        <>
                          <div className="truncate text-sm">{item.targetUrl}</div>
                          <a className="muted mt-1 block truncate text-xs underline" href={item.shortUrl} target="_blank" rel="noreferrer">{item.shortUrl}</a>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {editing === item.id ? (
                        <>
                          <button onClick={() => save(item)} className="primary-button !w-auto !px-3 !py-2 text-xs">{es ? "Guardar" : "Save"}</button>
                          <button onClick={() => setEditing(null)} className="secondary-button !px-3 !py-2 text-xs">{es ? "Cancelar" : "Cancel"}</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(item)} className="secondary-button !px-3 !py-2 text-xs">{es ? "Editar" : "Edit"}</button>
                          <button onClick={() => toggle(item)} className="secondary-button !px-3 !py-2 text-xs">{item.isActive ? (es ? "Pausar" : "Pause") : (es ? "Activar" : "Activate")}</button>
                          <button onClick={() => remove(item)} className="rounded-xl border border-[color:color-mix(in_srgb,var(--danger)_35%,transparent)] px-3 py-2 text-xs font-bold text-[var(--danger)]">{es ? "Eliminar" : "Delete"}</button>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
}
