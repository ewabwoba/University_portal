/** The only module allowed to read import.meta.env. Fails fast on missing values. */
export interface Environment {
  readonly apiBaseUrl: string;
  readonly appName: string;
  /** ISO 4217 code used when formatting money, e.g. the institution's billing currency. */
  readonly currencyCode: string;
  /** BCP 47 locale for number formatting, e.g. en-KE. */
  readonly locale: string;
}

function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing required environment variable ${name}. See .env.example.`);
  }
  return value.trim();
}

export const environment: Environment = Object.freeze({
  apiBaseUrl: required('VITE_API_BASE_URL').replace(/\/+$/, ''),
  appName: required('VITE_APP_NAME'),
  currencyCode: required('VITE_CURRENCY_CODE'),
  locale: required('VITE_LOCALE'),
});
