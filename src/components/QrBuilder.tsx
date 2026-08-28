"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { usePreferences } from "@/hooks/use-preferences";
import { copy } from "@/lib/i18n";
import { useAuth } from "@/features/auth/components/AuthProvider";
import {
  buildQrPayload,
  isDynamicDestinationValid,
  qrDefaults,
  type ErrorCorrectionLevel,
  type QrType,
} from "@/features/qr-codes/domain/qr-payload";
import { qrCodeService } from "@/features/qr-codes/services/qr-code-service";
import { QrTypeSelector } from "@/features/qr-codes/components/QrTypeSelector";
import { QrDesignControls } from "@/features/qr-codes/components/QrDesignControls";
import { QrPreview } from "@/features/qr-codes/components/QrPreview";

export function QrBuilder() {
  const router = useRouter();
  const { locale } = usePreferences();
  const { isAuthenticated } = useAuth();
  const t = copy[locale];

  const [type, setType] = useState<QrType>("url");
  const [value, setValue] = useState(qrDefaults.url);
  const [secondary, setSecondary] = useState("");
  const [tertiary, setTertiary] = useState("");
  const [wifiSecurity, setWifiSecurity] = useState("WPA");
  const [fg, setFg] = useState("#24304A");
  const [bg, setBg] = useState("#FFFFFF");
  const [level, setLevel] = useState<ErrorCorrectionLevel>("M");
  const [dynamic, setDynamic] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const payload = useMemo(
    () =>
      buildQrPayload({
        type,
        value,
        secondary,
        tertiary,
        wifiSecurity,
      }),
    [type, value, secondary, tertiary, wifiSecurity],
  );

  const encodedValue = savedUrl ?? payload;

  function resetFields(nextType: QrType) {
    setType(nextType);
    setValue(qrDefaults[nextType]);
    setSecondary("");
    setTertiary("");
    setSavedUrl(null);
    setNotice("");
  }

  function resetDynamicPreview() {
    setSavedUrl(null);
    setNotice("");
  }

  function downloadSvg() {
    const svg = document.getElementById("qrflow-svg");
    if (!svg) return;

    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "qrflow.svg";
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = "qrflow.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function saveDynamic() {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!isDynamicDestinationValid(type, payload)) {
      setNotice(
        locale === "es"
          ? "Los QR dinámicos necesitan una URL HTTP o HTTPS válida."
          : "Dynamic QR codes require a valid HTTP or HTTPS URL.",
      );
      return;
    }

    setSaving(true);
    setNotice("");

    try {
      const created = await qrCodeService.create({
        name: locale === "es" ? "Nuevo QR dinámico" : "New dynamic QR",
        targetUrl: payload,
      });
      setSavedUrl(created.shortUrl);
      setNotice(
        locale === "es"
          ? `Listo. El QR ${created.slug} ya es dinámico y editable desde tu dashboard.`
          : `Done. QR ${created.slug} is now dynamic and editable from your dashboard.`,
      );
    } catch (cause) {
      setNotice(
        cause instanceof Error
          ? cause.message
          : locale === "es"
            ? "No se pudo guardar el QR dinámico."
            : "Could not save the dynamic QR code.",
      );
    } finally {
      setSaving(false);
    }
  }

  const types: Array<{ id: QrType; label: string }> = [
    { id: "url", label: t.url },
    { id: "text", label: t.text },
    { id: "wifi", label: t.wifi },
    { id: "email", label: t.email },
    { id: "whatsapp", label: t.whatsapp },
  ];

  const inputClass = "field-input";

  return (
    <section id="builder" className="container-shell py-20">
      <div className="mb-8 max-w-2xl">
        <div className="section-kicker">{t.builderEyebrow}</div>
        <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{t.builderTitle}</h2>
        <p className="muted mt-3 leading-7">{t.builderDescription}</p>
      </div>

      <div className="card overflow-hidden rounded-[2rem] lg:grid lg:grid-cols-[1.08fr_.92fr]">
        <div className="p-5 sm:p-8">
          <div className="mb-7">
            <label className="mb-3 block text-sm font-bold">{t.type}</label>
            <QrTypeSelector value={type} options={types} onChange={resetFields} />
          </div>

          <div className="grid gap-4">
            <label className="field-label">
              {type === "wifi" ? t.ssid : type === "email" ? t.emailAddress : type === "whatsapp" ? t.phone : type === "text" ? t.text : t.destination}
              {type === "text" ? (
                <textarea data-testid="qr-primary-value" className={`${inputClass} min-h-24`} value={value} onChange={(event) => { setValue(event.target.value); resetDynamicPreview(); }} />
              ) : (
                <input data-testid="qr-primary-value" className={inputClass} value={value} onChange={(event) => { setValue(event.target.value); resetDynamicPreview(); }} />
              )}
            </label>

            {type === "wifi" && (
              <>
                <label className="field-label">
                  {t.password}
                  <input type="password" className={inputClass} value={secondary} onChange={(event) => setSecondary(event.target.value)} />
                </label>
                <label className="field-label">
                  {t.security}
                  <select className={inputClass} value={wifiSecurity} onChange={(event) => setWifiSecurity(event.target.value)}>
                    <option>WPA</option>
                    <option>WEP</option>
                    <option value="nopass">Open</option>
                  </select>
                </label>
              </>
            )}

            {type === "email" && (
              <>
                <label className="field-label">
                  {t.subject}
                  <input className={inputClass} value={secondary} onChange={(event) => setSecondary(event.target.value)} />
                </label>
                <label className="field-label">
                  {t.message}
                  <textarea className={`${inputClass} min-h-20`} value={tertiary} onChange={(event) => setTertiary(event.target.value)} />
                </label>
              </>
            )}

            {type === "whatsapp" && (
              <label className="field-label">
                {t.message}
                <textarea className={`${inputClass} min-h-20`} value={secondary} onChange={(event) => setSecondary(event.target.value)} />
              </label>
            )}
          </div>

          <div className="my-8 border-t border-[var(--border)]" />
          <div className="mb-4 text-sm font-bold">{t.design}</div>
          <QrDesignControls
            fg={fg}
            bg={bg}
            level={level}
            labels={{ fg: t.fg, bg: t.bg, correction: t.correction }}
            onFgChange={setFg}
            onBgChange={setBg}
            onLevelChange={setLevel}
          />

          <label className={`dynamic-option mt-7 ${dynamic ? "dynamic-option-active" : ""}`}>
            <input
              type="checkbox"
              data-testid="dynamic-toggle"
              checked={dynamic}
              onChange={(event) => {
                setDynamic(event.target.checked);
                if (!event.target.checked) resetDynamicPreview();
              }}
              className="mt-1 h-4 w-4 accent-[var(--brand)]"
            />
            <span>
              <strong className="block text-sm">{t.dynamic}</strong>
              <span className="muted mt-1 block text-xs leading-5">{t.dynamicHint}</span>
              {dynamic && !isAuthenticated && (
                <span className="mt-2 block text-xs font-bold text-[var(--brand)]">
                  {locale === "es" ? "Inicia sesión para guardar el destino y medir scans." : "Sign in to save the destination and track scans."}
                </span>
              )}
            </span>
          </label>

          {notice && <div className="notice-box mt-4" aria-live="polite">{notice}</div>}
        </div>

        <QrPreview
          value={encodedValue}
          fg={fg}
          bg={bg}
          level={level}
          canvasRef={canvasRef}
          dynamic={dynamic}
          labels={{
            preview: t.livePreview,
            ready: t.scanReady,
            invalid: t.invalid,
            svg: t.downloadSvg,
            png: t.downloadPng,
            dynamic: saving ? (locale === "es" ? "Guardando…" : "Saving…") : t.saveDynamic,
          }}
          onDownloadSvg={downloadSvg}
          onDownloadPng={downloadPng}
          onSaveDynamic={saveDynamic}
          saving={saving}
        />
      </div>
    </section>
  );
}
