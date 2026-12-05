import { describe, expect, it, vi } from 'vitest';
import { createListAuditLogsUseCase } from '@/features/audit/application/use-cases/listAuditLogs';
import type { AuditLogRepository } from '@/features/audit/domain/repositories/AuditLogRepository';
import { AppError } from '@/shared/domain/errors/AppError';

const fakeRepo = (): AuditLogRepository => ({
  list: vi.fn(async () => ({ items: [], page: 1, limit: 20, total: 0, totalPages: 1 })),
});

describe('listAuditLogs', () => {
  it('trims text filters and drops blank ones', async () => {
    const repo = fakeRepo();
    await createListAuditLogsUseCase(repo).execute({ page: 2, limit: 20, action: ' policy.approved ', entityType: '   ', from: '' });
    expect(repo.list).toHaveBeenCalledWith({ page: 2, limit: 20, action: 'policy.approved' });
  });
  it('rejects a reversed date range without calling the API', async () => {
    const repo = fakeRepo();
    await expect(createListAuditLogsUseCase(repo).execute({ from: '2026-12-10', to: '2026-12-01' })).rejects.toBeInstanceOf(AppError);
    expect(repo.list).not.toHaveBeenCalled();
  });
  it('accepts an equal start and end date', async () => {
    const repo = fakeRepo();
    await createListAuditLogsUseCase(repo).execute({ from: '2026-12-04', to: '2026-12-04' });
    expect(repo.list).toHaveBeenCalledWith({ from: '2026-12-04', to: '2026-12-04' });
  });
});
