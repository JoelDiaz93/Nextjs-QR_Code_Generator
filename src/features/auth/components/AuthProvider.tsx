"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { authService } from "@/features/auth/services/auth-service";
import {
  AUTH_CHANGED_EVENT,
  AUTH_STORAGE_KEY,
  clearSession,
  parseSession,
  writeSession,
} from "@/features/auth/services/auth-storage";
import type { AuthCredentials, AuthSession } from "@/features/auth/types/auth";

type AuthContextValue = {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isReady: boolean;
  signIn(credentials: AuthCredentials): Promise<AuthSession>;
  signUp(credentials: AuthCredentials): Promise<AuthSession>;
  signOut(): void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const EMPTY_SNAPSHOT = "";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGED_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGED_EVENT, callback);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(AUTH_STORAGE_KEY) ?? EMPTY_SNAPSHOT;
}

function getServerSnapshot() {
  return EMPTY_SNAPSHOT;
}

function subscribeHydration(callback: () => void) {
  void callback;
  return () => undefined;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isReady = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const session = useMemo(() => parseSession(snapshot), [snapshot]);

  const signIn = useCallback(async (credentials: AuthCredentials) => {
    const nextSession = await authService.signIn(credentials);
    writeSession(nextSession);
    return nextSession;
  }, []);

  const signUp = useCallback(async (credentials: AuthCredentials) => {
    const nextSession = await authService.signUp(credentials);
    writeSession(nextSession);
    return nextSession;
  }, []);

  const signOut = useCallback(() => {
    clearSession();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isReady,
      signIn,
      signUp,
      signOut,
    }),
    [session, isReady, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
