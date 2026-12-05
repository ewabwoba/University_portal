import { useQuery } from '@tanstack/react-query';
import { auditContainer } from '../../audit.container';
import type { AuditLogFilters } from '../../domain/repositories/AuditLogRepository';

export const auditKeys = { list: (filters: AuditLogFilters) => ['audit', 'list', filters] as const };

/** Cached, paginated audit trail. Keeps the previous page visible while the next loads. */
export function useAuditLogList(filters: AuditLogFilters) {
  return useQuery({
    queryKey: auditKeys.list(filters),
    queryFn: () => auditContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}
