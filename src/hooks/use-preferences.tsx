"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";

type Preferences = {
  locale: Locale;
  setLocale(value: Locale): void;
  dark: boolean;
  toggleTheme(): void;
};

const PreferencesContext = createContext<Preferences | null>(null);
const PREFERENCES_EVENT = "qrflow-preferences-changed";
const SERVER_SNAPSHOT = "es|light";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(PREFERENCES_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PREFERENCES_EVENT, callback);
  };
}

function getSnapshot() {
  const savedLocale = localStorage.getItem("qrflow-locale");
  const savedTheme = localStorage.getItem("qrflow-theme");
  const locale: Locale = savedLocale === "en" || savedLocale === "es" ? savedLocale : "es";
  const dark = savedTheme === "dark";
  return `${locale}|${dark ? "dark" : "light"}`;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
  const [localeValue, themeValue] = snapshot.split("|");
  const locale: Locale = localeValue === "en" ? "en" : "es";
  const dark = themeValue === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const value = useMemo<Preferences>(
    () => ({
      locale,
      setLocale(next) {
        localStorage.setItem("qrflow-locale", next);
        window.dispatchEvent(new Event(PREFERENCES_EVENT));
      },
      dark,
      toggleTheme() {
        localStorage.setItem("qrflow-theme", dark ? "light" : "dark");
        window.dispatchEvent(new Event(PREFERENCES_EVENT));
      },
    }),
    [locale, dark],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences must be used within PreferencesProvider");
  return context;
}
