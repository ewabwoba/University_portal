/**
 * Code rules shared by every catalogue entity (campus, faculty, department, programme, unit).
 * Mirrors the backend `Code` value object: 2-20 chars, A-Z, 0-9 or hyphen, not starting with a hyphen.
 */
export const CATALOG_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{1,19}$/;
export const CATALOG_NAME_MAX_LENGTH = 150;
/** Backend error code returned (HTTP 409) when a code is already in use. */
export const CODE_TAKEN_ERROR = 'CODE_ALREADY_EXISTS';

/** Upper-cases and trims user input into the canonical code format. */
export const normalizeCatalogCode = (raw: string): string => raw.trim().toUpperCase();

export const isValidCatalogCode = (code: string): boolean => CATALOG_CODE_PATTERN.test(code);
