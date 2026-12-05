import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Policy } from '../../domain/entities/Policy';
import type { PolicyRepository } from '../../domain/repositories/PolicyRepository';
import { canApprovePolicy, canRejectPolicy } from '../../domain/value-objects/policyRules';

export interface ApprovePolicyInput {
  readonly policy: Policy;
  /** The signed-in user, used for the separation-of-duties check. */
  readonly actorId: string;
  readonly comment?: string;
}

export interface RejectPolicyInput {
  readonly policy: Policy;
  readonly comment: string;
}

export const SELF_APPROVAL_CODE = 'SELF_APPROVAL';
export const NOT_PENDING_CODE = 'POLICY_NOT_PENDING';

/** Approves a pending draft. A drafter cannot approve their own policy; the check runs before any request. */
export function createApprovePolicyUseCase(repo: PolicyRepository): UseCase<ApprovePolicyInput, Policy> {
  return {
    async execute({ policy, actorId, comment }) {
      if (policy.status !== 'DRAFT') {
        throw new AppError({ kind: 'conflict', message: 'Policy is not pending.', code: NOT_PENDING_CODE });
      }
      if (!canApprovePolicy(policy, actorId)) {
        throw new AppError({ kind: 'forbidden', message: 'You cannot approve your own draft.', code: SELF_APPROVAL_CODE });
      }
      const trimmed = comment?.trim();
      return repo.approve(policy.id, trimmed ? trimmed : undefined);
    },
  };
}

/** Rejects a pending draft. A reason is mandatory so the decision can be audited. */
export function createRejectPolicyUseCase(repo: PolicyRepository): UseCase<RejectPolicyInput, Policy> {
  return {
    async execute({ policy, comment }) {
      if (!canRejectPolicy(policy)) {
        throw new AppError({ kind: 'conflict', message: 'Policy is not pending.', code: NOT_PENDING_CODE });
      }
      const reason = comment.trim();
      if (reason === '') {
        throw new AppError({
          kind: 'validation',
          message: 'A reason is required.',
          fieldErrors: [{ field: 'comment', messages: ['required'] }],
        });
      }
      return repo.reject(policy.id, reason);
    },
  };
}
