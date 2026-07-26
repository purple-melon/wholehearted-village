import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, getStoredToken, setStoredToken } from "../api/client";
import * as authApi from "../api/auth";
import * as profilesApi from "../api/profiles";
import type { CreateProfileInput } from "../api/profiles";
import type { ProfileWithDetails } from "../types/domain";

/**
 * Where the signed-in member currently stands:
 *  - "loading": we're still checking a stored session token on app boot.
 *  - "signed_out": no valid session.
 *  - "needs_onboarding": account exists (has a token) but no profile yet —
 *    e.g. they signed up but closed the tab mid-onboarding. Send them
 *    back into the onboarding wizard.
 *  - "signed_in": account + profile both exist.
 */
type AuthStatus = "loading" | "signed_out" | "needs_onboarding" | "signed_in";

interface AuthContextValue {
  status: AuthStatus;
  profile: ProfileWithDetails | null;
  logIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logOut: () => void;
  completeOnboarding: (input: CreateProfileInput) => Promise<void>;
  /** Re-fetches the profile — call after any action that changes the balance or profile fields. */
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [profile, setProfile] = useState<ProfileWithDetails | null>(null);

  const refreshProfile = useCallback(async () => {
    try {
      const freshProfile = await profilesApi.getMyProfile();
      setProfile(freshProfile);
      setStatus("signed_in");
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        setProfile(null);
        setStatus("needs_onboarding");
        return;
      }
      // Any other failure (expired/invalid token) means the session is no longer usable.
      setStoredToken(null);
      setProfile(null);
      setStatus("signed_out");
    }
  }, []);

  // On app boot, see if a stored token still resolves to a real session.
  useEffect(() => {
    if (getStoredToken()) {
      void refreshProfile();
    } else {
      setStatus("signed_out");
    }
  }, [refreshProfile]);

  const logIn = useCallback(
    async (email: string, password: string) => {
      const { token } = await authApi.logIn(email, password);
      setStoredToken(token);
      await refreshProfile();
    },
    [refreshProfile],
  );

  const signUp = useCallback(async (email: string, password: string) => {
    const { token } = await authApi.signUp(email, password);
    setStoredToken(token);
    setProfile(null);
    setStatus("needs_onboarding");
  }, []);

  const logOut = useCallback(() => {
    setStoredToken(null);
    setProfile(null);
    setStatus("signed_out");
  }, []);

  // Deliberately does NOT call refreshProfile: OnboardingPage shows a
  // welcome screen ("Welcome to the Village...") after this resolves, and
  // only calls refreshProfile itself once the member clicks through — that's
  // the moment `status` flips to "signed_in" and the app routes them in.
  const completeOnboarding = useCallback(async (input: CreateProfileInput) => {
    await profilesApi.createProfile(input);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ status, profile, logIn, signUp, logOut, completeOnboarding, refreshProfile }),
    [status, profile, logIn, signUp, logOut, completeOnboarding, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
