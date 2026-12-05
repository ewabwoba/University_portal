import { auditContent } from './auditContent';

/** Readable text for a recorded value: primitives as-is, objects and arrays as compact JSON. */
export function formatAuditValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return auditContent.detail.empty;
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}
