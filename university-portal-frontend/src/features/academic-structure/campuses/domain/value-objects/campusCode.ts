import {
  CATALOG_CODE_PATTERN,
  CATALOG_NAME_MAX_LENGTH,
  isValidCatalogCode,
  normalizeCatalogCode,
} from '../../../shared/domain/catalogCode';

/** Campus codes follow the shared catalogue rules. Kept as aliases so campus code reads naturally. */
export const CAMPUS_CODE_PATTERN = CATALOG_CODE_PATTERN;
export const CAMPUS_NAME_MAX_LENGTH = CATALOG_NAME_MAX_LENGTH;
export const normalizeCampusCode = normalizeCatalogCode;
export const isValidCampusCode = isValidCatalogCode;
