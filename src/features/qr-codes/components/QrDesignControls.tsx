import type { ErrorCorrectionLevel } from "@/features/qr-codes/domain/qr-payload";

const inputClass = "field-input field-input-compact";

type Props = {
  fg: string;
  bg: string;
  level: ErrorCorrectionLevel;
  labels: { fg: string; bg: string; correction: string };
  onFgChange(value: string): void;
  onBgChange(value: string): void;
  onLevelChange(value: ErrorCorrectionLevel): void;
};

export function QrDesignControls({ fg, bg, level, labels, onFgChange, onBgChange, onLevelChange }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <label className="grid gap-2 text-xs font-semibold muted">
        {labels.fg}
        <input type="color" className="h-11 w-full rounded-xl bg-transparent" value={fg} onChange={(event) => onFgChange(event.target.value)} />
      </label>
      <label className="grid gap-2 text-xs font-semibold muted">
        {labels.bg}
        <input type="color" className="h-11 w-full rounded-xl bg-transparent" value={bg} onChange={(event) => onBgChange(event.target.value)} />
      </label>
      <label className="grid gap-2 text-xs font-semibold muted">
        {labels.correction}
        <select className={inputClass} value={level} onChange={(event) => onLevelChange(event.target.value as ErrorCorrectionLevel)}>
          <option value="L">L · 7%</option>
          <option value="M">M · 15%</option>
          <option value="Q">Q · 25%</option>
          <option value="H">H · 30%</option>
        </select>
      </label>
    </div>
  );
}
