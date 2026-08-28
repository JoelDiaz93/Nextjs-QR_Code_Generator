export type QrType = "url" | "text" | "wifi" | "email" | "whatsapp";
export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type QrContent = {
  type: QrType;
  value: string;
  secondary?: string;
  tertiary?: string;
  wifiSecurity?: string;
};

function escapeWifiValue(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

export function buildQrPayload(content: QrContent): string {
  const value = content.value.trim();
  if (!value) return "";

  switch (content.type) {
    case "wifi":
      return `WIFI:T:${content.wifiSecurity ?? "WPA"};S:${escapeWifiValue(value)};P:${escapeWifiValue(content.secondary ?? "")};;`;
    case "email":
      return `mailto:${value}?subject=${encodeURIComponent(content.secondary ?? "")}&body=${encodeURIComponent(content.tertiary ?? "")}`;
    case "whatsapp": {
      const phone = value.replace(/\D/g, "");
      return phone ? `https://wa.me/${phone}?text=${encodeURIComponent(content.secondary ?? "")}` : "";
    }
    case "url":
    case "text":
      return value;
  }
}

export function isDynamicDestinationValid(type: QrType, payload: string): boolean {
  if (type !== "url") return false;

  try {
    const url = new URL(payload);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const qrDefaults: Record<QrType, string> = {
  url: "https://example.com",
  text: "QRFlow",
  wifi: "My WiFi",
  email: "hello@example.com",
  whatsapp: "593999999999",
};
