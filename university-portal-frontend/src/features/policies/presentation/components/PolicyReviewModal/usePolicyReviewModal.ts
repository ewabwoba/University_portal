import { useState } from 'react';
import { useAuth, usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { NOT_PENDING_CODE, SELF_APPROVAL_CODE } from '../../../application/use-cases/decidePolicy';
import type { Policy } from '../../../domain/entities/Policy';
import { canApprovePolicy, canRejectPolicy } from '../../../domain/value-objects/policyRules';
import { policyContent } from '../../content/policyContent';
import { describePolicyParameters, type PolicyRow } from '../../content/describePolicy';
import { useApprovePolicy, useRejectPolicy } from '../../hooks/usePolicies';

export interface PolicyReviewModel {
  readonly rows: readonly PolicyRow[];
  readonly canApprove: boolean;
  readonly canReject: boolean;
  /** The viewer holds the approve permission but drafted this version, so the decision is not theirs to make. */
  readonly isOwnDraft: boolean;
  readonly comment: string;
  readonly commentError: string | null;
  readonly formError: ErrorView | null;
  readonly isWorking: boolean;
  readonly setComment: (value: string) => void;
  readonly approve: () => Promise<void>;
  readonly reject: () => Promise<void>;
}

function describeDecisionError(error: unknown): { comment: string | null; form: ErrorView | null } {
  const { validation } = policyContent;
  if (isAppError(error)) {
    if (error.code === SELF_APPROVAL_CODE) return { comment: null, form: { message: validation.selfApproval } };
    if (error.code === NOT_PENDING_CODE) return { comment: null, form: { message: validation.notPending } };
    if (error.fieldErrors.some((entry) => entry.field === 'comment')) return { comment: validation.commentRequired, form: null };
  }
  return { comment: null, form: describeAppError(error) };
}

/** Logic for PolicyReviewModal: decide a pending draft, with separation of duties applied before any request. */
export function usePolicyReviewModal(policy: Policy, onDone: () => void): PolicyReviewModel {
  const { user } = useAuth();
  const mayDecide = usePermission(Permissions.POLICY_APPROVE);
  const approveMutation = useApprovePolicy();
  const rejectMutation = useRejectPolicy();
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const [formError, setFormError] = useState<ErrorView | null>(null);

  const actorId = user?.id ?? '';
  const run = async (action: () => Promise<unknown>): Promise<void> => {
    setCommentError(null);
    setFormError(null);
    try {
      await action();
      onDone();
    } catch (error) {
      const described = describeDecisionError(error);
      setCommentError(described.comment);
      setFormError(described.form);
    }
  };

  return {
    rows: describePolicyParameters(policy),
    canApprove: mayDecide && canApprovePolicy(policy, actorId),
    canReject: mayDecide && canRejectPolicy(policy),
    isOwnDraft: mayDecide && policy.status === 'DRAFT' && policy.createdById === actorId,
    comment,
    commentError,
    formError,
    isWorking: approveMutation.isPending || rejectMutation.isPending,
    setComment,
    approve: () => run(() => approveMutation.mutateAsync({ policy, actorId, comment })),
    reject: () => run(() => rejectMutation.mutateAsync({ policy, comment })),
  };
}
