"use client";

import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as learnerAuth from "@/features/auth/api";
import { clearLearnerToken, getLearnerToken, LEARNER_TOKEN_KEY, setLearnerToken } from "@/shared/api/storage";
import type {
  AuthSuccessResponse,
  LearnerProfile,
  LoginPayload,
  MeResponse,
  RegisterPayload,
  RegisterResponse,
  VerifyOtpPayload,
} from "@/features/auth/types";

// Holds the signed-in learner (student) for the learner APIs.
// Mounted once in app/layout.tsx.

interface LearnerAuthContextValue {
  /** The signed-in learner's profile, or null when signed out. */
  learner: LearnerProfile | null;
  /** Full GET /api/me response (profile, entitlements, aiks), or null. */
  me: MeResponse | null;
  /** True until the first session check finishes, and while refresh() runs without a learner. */
  loading: boolean;
  isAuthenticated: boolean;
  /** Signs in with email + password. Throws the API error (use parseApiError / verificationRequired). */
  login: (payload: LoginPayload) => Promise<AuthSuccessResponse>;
  /** Revokes the token on the server (best effort) and clears the session in every tab. */
  logout: () => Promise<void>;
  /** Reloads GET /api/me. Returns the profile, or null when signed out / the token is invalid. */
  refresh: () => Promise<LearnerProfile | null>;
    /** True when a session may exist, even if the profile could not be loaded. */
  hasSession: boolean;
  /** Creates an account. `signedIn` is false when the email still needs verification. */
  register: (payload: RegisterPayload) => Promise<RegisterResponse & { signedIn: boolean }>;
  /** Verifies the emailed code and signs the learner in. */
  verifyOtp: (payload: VerifyOtpPayload) => Promise<void>;
  /** Replaces the learner in memory, e.g. after PUT /api/me. */
  setLearner: (learner: LearnerProfile | null) => void;
}

const LearnerAuthContext = createContext<LearnerAuthContextValue | null>(null);

export function LearnerAuthProvider({ children }: { children: ReactNode }) {
  const [learner, setLearnerState] = useState<LearnerProfile | null>(null);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  // Only the latest refresh() may update state (a slower, older one must not overwrite it).
  const requestId = useRef(0);

  const clearSession = useCallback(() => {
    requestId.current++;
    setHasSession(false);
    setLearnerState(null);
    setMe(null);
    setLoading(false);
  }, []);

  const refresh = useCallback(async (): Promise<LearnerProfile | null> => {
    const id = ++requestId.current;

    const hasToken = !!getLearnerToken();
    setHasSession(hasToken);
    if (!hasToken) {
      setLearnerState(null);
      setMe(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      // A stale token clears itself (client.ts) without sending a visitor on a public page to /login.
      const data = await learnerAuth.getMe({ skipAuthRedirect: true });
      if (id !== requestId.current) return data.profile;
      setMe(data);
      setLearnerState(data.profile);
      return data.profile;
    } catch (error) {
      if (id !== requestId.current) return null;
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setHasSession(false);
        setLearnerState(null);
        setMe(null);
        return null;
      }
      // Network / server error: keep whatever we had rather than signing the learner out.
      return null;
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  const startSession = useCallback(
    async (token: string, profile?: LearnerProfile) => {
      setLearnerToken(token);
      if (profile) setLearnerState(profile);
      return refresh();
    },
    [refresh]
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await learnerAuth.login(payload);
      await startSession(response.token, response.student);
      return response;
    },
    [startSession]
  );


    const register = useCallback(
    async (payload: RegisterPayload) => {
      const response = await learnerAuth.register(payload);
      if (response.token) await startSession(response.token, response.student);
      return { ...response, signedIn: !!response.token };
    },
    [startSession]
  );

  const verifyOtp = useCallback(
    async (payload: VerifyOtpPayload) => {
      const response = await learnerAuth.verifyOtp(payload);
      await startSession(response.token, response.student);
    },
    [startSession]
  );
  
  const logout = useCallback(async () => {
    try {
      if (getLearnerToken()) await learnerAuth.logout();
    } catch {
      // Already invalid or offline: the local session is cleared anyway.
    } finally {
      clearLearnerToken();
      clearSession();
    }
  }, [clearSession]);

  const setLearner = useCallback((profile: LearnerProfile | null) => {
    setLearnerState(profile);
    setMe((current) => (current && profile ? { ...current, profile } : profile ? current : null));
  }, []);

  // Load the learner once on mount when a token exists.
  useEffect(() => {
    refresh();
  }, [refresh]);

  // Keep tabs in sync: login, logout or an expired token in another tab updates this one.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== LEARNER_TOKEN_KEY) return;
      if (getLearnerToken()) {
        refresh();
      } else {
        clearSession();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [refresh, clearSession]);

  const value = useMemo<LearnerAuthContextValue>(
    () => ({
      learner,
      me,
      loading,
      isAuthenticated: learner !== null,
      login,
      logout,
      refresh,
      hasSession,
      register,
      verifyOtp,
      setLearner,
    }),
      [learner, me, loading, hasSession, login, logout, refresh, register, verifyOtp, setLearner]
  );

  return <LearnerAuthContext.Provider value={value}>{children}</LearnerAuthContext.Provider>;
}

/** The signed-in learner and auth actions. Must be used inside <LearnerAuthProvider>. */
export function useLearnerAuth(): LearnerAuthContextValue {
  const context = useContext(LearnerAuthContext);
  if (!context) {
    throw new Error("useLearnerAuth must be used inside <LearnerAuthProvider>.");
  }
  return context;
}