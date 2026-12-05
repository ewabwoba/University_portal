import { AppError } from '@/shared/domain/errors/AppError';
import { POLICY_STATUSES, type Policy, type PolicyStatus } from '../../domain/entities/Policy';
import type { PolicyDto } from '../api/policiesApi';

const isPolicyStatus = (value: string): value is PolicyStatus => (POLICY_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown status: guessing could show an approve action on a policy that is not pending. */
export function toPolicy(dto: PolicyDto): Policy {
  if (!isPolicyStatus(dto.status)) {
    throw new AppError({ kind: 'unknown', message: `Unrecognised policy status: ${dto.status}` });
  }
  return {
    id: dto.id,
    type: dto.type,
    version: dto.version,
    status: dto.status,
    effectiveFrom: dto.effectiveFrom,
    parameters: dto.parameters,
    note: dto.note ?? null,
    createdById: dto.createdById,
    createdAt: dto.createdAt,
    decidedById: dto.decidedById ?? null,
    decidedAt: dto.decidedAt ?? null,
    decisionComment: dto.decisionComment ?? null,
  };
}
