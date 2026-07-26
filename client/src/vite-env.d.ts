/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public API base URL for production (see the comment in api/client.ts). Optional — empty means same-origin. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
