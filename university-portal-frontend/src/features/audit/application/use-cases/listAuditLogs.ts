import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AuditLogEntry } from '../../domain/entities/AuditLogEntry';
import type { AuditLogFilters, AuditLogRepository } from '../../domain/repositories/AuditLogRepository';

const TEXT_FILTERS = ['action', 'entityType', 'actorId', 'from', 'to'] as const;

/** Trims text filters, drops blanks, and rejects a reversed date range before any request is made. */
export function createListAuditLogsUseCase(repo: AuditLogRepository): UseCase<AuditLogFilters, Paginated<AuditLogEntry>> {
  return {
    async execute(filters) {
      const cleaned: Record<string, string | number> = {};
      if (filters.page !== undefined) cleaned['page'] = filters.page;
      if (filters.limit !== undefined) cleaned['limit'] = filters.limit;
      for (const key of TEXT_FILTERS) {
        const value = filters[key]?.trim();
        if (value) cleaned[key] = value;
      }
      const { from, to } = cleaned;
      if (typeof from === 'string' && typeof to === 'string' && from > to) {
        throw new AppError({
          kind: 'validation',
          message: 'Start date is after end date.',
          fieldErrors: [{ field: 'from', messages: ['Start date is after end date.'] }],
        });
      }
      return repo.list(cleaned as AuditLogFilters);
    },
  };
}
