import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { formatDate, formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { Policy } from '../../../domain/entities/Policy';
import { policyContent as t } from '../../content/policyContent';
import { policyTypeLabel } from '../../content/describePolicy';
import styles from './PolicyReviewModal.module.css';
import { usePolicyReviewModal } from './usePolicyReviewModal';

export interface PolicyReviewModalProps {
  readonly policy: Policy;
  readonly onClose: () => void;
}

/** View only: shows a policy version's rules and, for an eligible approver, the decision controls. */
export function PolicyReviewModal({ policy, onClose }: PolicyReviewModalProps) {
  const m = usePolicyReviewModal(policy, onClose);
  const text = t.reviewModal;
  const canDecide = m.canApprove || m.canReject;
  return (
    <Modal title={text.title(policyTypeLabel(policy.type), policy.version)} onClose={onClose}>
      {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
      <dl className={styles['meta']}>
        <dt>{text.effectiveFrom}</dt><dd>{formatDate(policy.effectiveFrom)}</dd>
        <dt>{text.drafted}</dt><dd>{formatDateTime(policy.createdAt)}</dd>
        {policy.note ? (<><dt>{text.note}</dt><dd>{policy.note}</dd></>) : null}
        {policy.decidedAt ? (<><dt>{text.decided}</dt><dd>{`${t.statuses[policy.status]}, ${formatDateTime(policy.decidedAt)}`}</dd></>) : null}
        {policy.decisionComment ? (<><dt>{text.decisionComment}</dt><dd>{policy.decisionComment}</dd></>) : null}
      </dl>
      <h3 className={styles['heading']}>{text.parameters}</h3>
      <dl className={styles['meta']}>
        {m.rows.map((row) => (<><dt key={`${row.key}-l`}>{row.label}</dt><dd key={`${row.key}-v`}>{row.value}</dd></>))}
      </dl>
      {m.isOwnDraft ? <p className={styles['notice']}>{text.ownDraft}</p> : null}
      {canDecide ? (
        <div className={styles['decision']}>
          <Input label={text.commentLabel} value={m.comment} error={m.commentError ?? undefined} onChange={(e) => m.setComment(e.target.value)} />
          <p className={styles['hint']}>{text.commentHint}</p>
          <div className={styles['actions']}>
            {m.canReject ? <Button variant="ghost" loading={m.isWorking} onClick={() => void m.reject()}>{text.reject}</Button> : null}
            {m.canApprove ? <Button variant="accent" loading={m.isWorking} onClick={() => void m.approve()}>{text.approve}</Button> : null}
          </div>
        </div>
      ) : (
        <div className={styles['actions']}><Button variant="ghost" onClick={onClose}>{text.close}</Button></div>
      )}
    </Modal>
  );
}
