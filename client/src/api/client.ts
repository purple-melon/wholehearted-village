const AUTH_TOKEN_STORAGE_KEY = "whv_session_token";

/**
 * Where the API lives. Locally this is left empty so requests go to
 * `/api/...` on the same origin, which Vite's dev proxy (see
 * vite.config.ts) forwards to the local server. In production — e.g. the
 * client deployed on Vercel with the server hosted elsewhere (Railway,
 * Render, Fly...) — there's no such proxy, so set VITE_API_BASE_URL to
 * the server's public URL (no trailing slash), such as
 * "https://wholehearted-village-api.up.railway.app".
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

/** An error response from the API, carrying the HTTP status so callers can branch on it if needed. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  }
}

/**
 * Thin fetch wrapper shared by every api/*.ts module: attaches the
 * session token, sends/parses JSON, and turns non-2xx responses into a
 * thrown ApiError so callers can just `await` and `catch`.
 */
export async function apiFetch<TResponse>(path: string, options: RequestInit = {}): Promise<TResponse> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}/api${path}`, { ...options, headers });

  if (response.status === 204) {
    return undefined as TResponse;
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? String((body as { error: unknown }).error)
        : "Something went wrong";
    throw new ApiError(message, response.status);
  }

  return body as TResponse;
}
