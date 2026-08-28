import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import type { RefObject } from "react";
import type { ErrorCorrectionLevel } from "@/features/qr-codes/domain/qr-payload";

type Props = {
  value: string;
  fg: string;
  bg: string;
  level: ErrorCorrectionLevel;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  labels: {
    preview: string;
    ready: string;
    invalid: string;
    svg: string;
    png: string;
    dynamic: string;
  };
  dynamic: boolean;
  onDownloadSvg(): void;
  onDownloadPng(): void;
  onSaveDynamic(): void;
  saving?: boolean;
};

export function QrPreview({ value, fg, bg, level, canvasRef, labels, dynamic, onDownloadSvg, onDownloadPng, onSaveDynamic, saving = false }: Props) {
  const valid = value.length > 0;

  return (
    <div className="qr-preview-panel grid-dots">
      <div className="mb-3 text-xs font-bold uppercase tracking-[.18em] muted">{labels.preview}</div>
      <div className="qr-paper">
        {valid ? (
          <QRCodeSVG id="qrflow-svg" value={value} size={240} bgColor={bg} fgColor={fg} level={level} marginSize={2} />
        ) : (
          <div className="grid h-60 w-60 place-items-center p-8 text-center text-sm muted">{labels.invalid}</div>
        )}
      </div>
      <div className="mt-4 text-xs font-semibold text-[var(--success)]">● {labels.ready}</div>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <button type="button" disabled={!valid} onClick={onDownloadSvg} className="secondary-button">{labels.svg}</button>
        <button type="button" disabled={!valid} onClick={onDownloadPng} className="secondary-button">{labels.png}</button>
        {dynamic && <button data-testid="save-dynamic" type="button" disabled={!valid || saving} onClick={onSaveDynamic} className="primary-button !w-auto !py-2.5">{labels.dynamic}</button>}
      </div>
      <div className="pointer-events-none absolute opacity-0" aria-hidden="true">
        <QRCodeCanvas ref={canvasRef} value={value || "QRFlow"} size={1024} bgColor={bg} fgColor={fg} level={level} marginSize={4} />
      </div>
    </div>
  );
}
