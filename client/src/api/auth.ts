import { apiFetch } from "./client";

interface AuthResponse {
  id: string;
  token: string;
}

/** First step of onboarding: create the account that the profile will attach to. */
export function signUp(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function logIn(email: string, password: string): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}
