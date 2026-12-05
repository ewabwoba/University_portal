import type { AuditLogEntry } from '../../domain/entities/AuditLogEntry';
import type { AuditLogDto } from '../api/auditApi';

export const toAuditLogEntry = (dto: AuditLogDto): AuditLogEntry => ({
  id: dto.id,
  occurredAt: dto.occurredAt,
  actorId: dto.actorId,
  actorEmail: dto.actorEmail ?? null,
  action: dto.action,
  entityType: dto.entityType,
  entityId: dto.entityId,
  before: dto.before ?? null,
  after: dto.after ?? null,
  correlationId: dto.correlationId ?? null,
});
