import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AuditLogEntry } from '../../domain/entities/AuditLogEntry';
import type { AuditLogFilters, AuditLogRepository } from '../../domain/repositories/AuditLogRepository';
import type { AuditApi } from '../api/auditApi';
import { toAuditLogEntry } from '../mappers/auditLogMapper';

export class HttpAuditLogRepository implements AuditLogRepository {
  constructor(private readonly api: AuditApi) {}

  async list(filters: AuditLogFilters): Promise<Paginated<AuditLogEntry>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toAuditLogEntry) };
  }
}
