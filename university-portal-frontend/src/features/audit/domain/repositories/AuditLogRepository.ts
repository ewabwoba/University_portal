import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AuditLogEntry } from '../entities/AuditLogEntry';

export interface AuditLogFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly action?: string;
  readonly entityType?: string;
  readonly actorId?: string;
  /** Inclusive calendar dates, YYYY-MM-DD. */
  readonly from?: string;
  readonly to?: string;
}

/** Port for reading the audit trail. The trail is append-only, so there is no write side. */
export interface AuditLogRepository {
  list(filters: AuditLogFilters): Promise<Paginated<AuditLogEntry>>;
}
