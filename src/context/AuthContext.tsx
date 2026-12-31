import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { config } from "@/config";
import { authService } from "@/services";
import type { AuthSession, LoginRequest, UserRole } from "@/types";

interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  hydrated: boolean;
  login: (body: LoginRequest) => Promise<AuthSession>;
  aadhaarLogin: (body: { aadhaarNumber: string; otp: string }) => Promise<AuthSession>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(config.tokenStorageKey);
      if (raw) setSession(JSON.parse(raw) as AuthSession);
    } catch {
      window.localStorage.removeItem(config.tokenStorageKey);
    }
    setHydrated(true);
  }, []);

  const login = useCallback(async (body: LoginRequest) => {
    const next = await authService.login(body);
    window.localStorage.setItem(config.tokenStorageKey, JSON.stringify(next));
    setSession(next);
    return next;
  }, []);

  const aadhaarLogin = useCallback(async (body: { aadhaarNumber: string; otp: string }) => {
    const next = await authService.aadhaarLogin(body);
    window.localStorage.setItem(config.tokenStorageKey, JSON.stringify(next));
    setSession(next);
    return next;
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(config.tokenStorageKey);
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      role: session?.role ?? null,
      hydrated,
      login,
      aadhaarLogin,
      logout,
    }),
    [session, hydrated, login, aadhaarLogin, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export const homeForRole = (role: UserRole | null) =>
  role === "ADMIN" ? "/admin" : role === "OFFICER" ? "/officer" : "/citizen";
