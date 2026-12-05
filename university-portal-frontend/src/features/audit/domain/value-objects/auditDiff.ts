import type { AuditSnapshot } from '../entities/AuditLogEntry';

export interface AuditFieldChange {
  readonly field: string;
  readonly before: unknown;
  readonly after: unknown;
}

const sameValue = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Fields whose value differs between two snapshots, sorted by name. A missing snapshot counts as empty. */
export function computeAuditChanges(before: AuditSnapshot | null, after: AuditSnapshot | null): readonly AuditFieldChange[] {
  const previous = before ?? {};
  const next = after ?? {};
  const fields = [...new Set([...Object.keys(previous), ...Object.keys(next)])].sort();
  return fields
    .filter((field) => !sameValue(previous[field], next[field]))
    .map((field) => ({ field, before: previous[field], after: next[field] }));
}
