import type { QrType } from "@/features/qr-codes/domain/qr-payload";

type Props = {
  value: QrType;
  options: Array<{ id: QrType; label: string }>;
  onChange(type: QrType): void;
};

export function QrTypeSelector({ value, options, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="QR type">
      {options.map((option) => (
        <button
          type="button"
          key={option.id}
          onClick={() => onChange(option.id)}
          className={`choice-chip ${value === option.id ? "choice-chip-active" : ""}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
