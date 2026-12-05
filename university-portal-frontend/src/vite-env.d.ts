/// <reference types="vite/client" />

/** Typed Vite env. Add every new VITE_* variable here and in .env.example. */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_CURRENCY_CODE: string;
  readonly VITE_LOCALE: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
