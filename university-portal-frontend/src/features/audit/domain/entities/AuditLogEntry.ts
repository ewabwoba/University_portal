/** Values captured before/after a sensitive change (BRD FR-27). */
export type AuditSnapshot = Readonly<Record<string, unknown>>;

/** One immutable audit record (backend GET /audit-logs). */
export interface AuditLogEntry {
  readonly id: string;
  readonly occurredAt: string;
  readonly actorId: string;
  readonly actorEmail: string | null;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly before: AuditSnapshot | null;
  readonly after: AuditSnapshot | null;
  readonly correlationId: string | null;
}
