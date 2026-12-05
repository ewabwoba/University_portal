import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createListAuditLogsUseCase } from './application/use-cases/listAuditLogs';
import { createAuditApi } from './infrastructure/api/auditApi';
import { HttpAuditLogRepository } from './infrastructure/repositories/HttpAuditLogRepository';

/** Composition root for the audit feature. */
const repository = new HttpAuditLogRepository(createAuditApi(httpClient));

export const auditContainer = { list: createListAuditLogsUseCase(repository) } as const;
