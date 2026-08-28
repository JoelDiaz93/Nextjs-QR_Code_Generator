import type { AuthSession } from "@/features/auth/types/auth";

export const AUTH_STORAGE_KEY = "qrflow-session";
export const AUTH_CHANGED_EVENT = "qrflow-auth-changed";

export function serializeSession(session: AuthSession): string {
  return JSON.stringify(session);
}

export function parseSession(value: string | null, now = Date.now()): AuthSession | null {
  if (!value) return null;

  try {
    const session = JSON.parse(value) as Partial<AuthSession>;
    if (!session.accessToken || !session.email || !session.expiresAt) return null;
    if (Date.parse(session.expiresAt) <= now) return null;
    return session as AuthSession;
  } catch {
    return null;
  }
}

export function readSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  return parseSession(window.localStorage.getItem(AUTH_STORAGE_KEY));
}

export function writeSession(session: AuthSession): void {
  window.localStorage.setItem(AUTH_STORAGE_KEY, serializeSession(session));
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function clearSession(): void {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

export function getAccessToken(): string | null {
  return readSession()?.accessToken ?? null;
}
