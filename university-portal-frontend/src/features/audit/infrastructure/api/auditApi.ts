import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AuditLogFilters } from '../../domain/repositories/AuditLogRepository';

/** Wire format of an audit record. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface AuditLogDto {
  readonly id: string;
  readonly occurredAt: string;
  readonly actorId: string;
  readonly actorEmail?: string | null;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string;
  readonly before?: Readonly<Record<string, unknown>> | null;
  readonly after?: Readonly<Record<string, unknown>> | null;
  readonly correlationId?: string | null;
}

export interface AuditApi {
  list(filters: AuditLogFilters): Promise<Paginated<AuditLogDto>>;
}

export function createAuditApi(http: HttpClient): AuditApi {
  return { list: (filters) => http.get<Paginated<AuditLogDto>>('/audit-logs', { query: { ...filters } }) };
}
