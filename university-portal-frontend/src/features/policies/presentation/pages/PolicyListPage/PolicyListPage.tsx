import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge, type StatusBadgeProps } from '@/shared/presentation/components/StatusBadge';
import { formatDate, formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { Policy, PolicyStatus } from '../../../domain/entities/Policy';
import { PolicyFormModal } from '../../components/PolicyFormModal';
import { PolicyReviewModal } from '../../components/PolicyReviewModal';
import { policyTypeLabel } from '../../content/describePolicy';
import { policyContent as t } from '../../content/policyContent';
import styles from './PolicyListPage.module.css';
import { usePolicyListPage } from './usePolicyListPage';

const TONE_BY_STATUS: Readonly<Record<PolicyStatus, StatusBadgeProps['tone']>> = {
  DRAFT: 'warning',
  ACTIVE: 'success',
  SUPERSEDED: 'neutral',
  REJECTED: 'danger',
};

/** View only: renders the model from usePolicyListPage. */
export function PolicyListPage() {
  const m = usePolicyListPage();
  const typeOptions = [{ value: '', label: t.filters.all }, ...m.typeKeys.map((key) => ({ value: key, label: t.types[key].label }))];
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((key) => ({ value: key, label: t.statuses[key] }))];

  const columns: DataTableColumn<Policy>[] = [
    { key: 'policy', header: t.columns.policy, render: (p) => <strong>{policyTypeLabel(p.type)}</strong> },
    { key: 'version', header: t.columns.version, render: (p) => t.version(p.version) },
    { key: 'status', header: t.columns.status, render: (p) => <StatusBadge tone={TONE_BY_STATUS[p.status]} label={t.statuses[p.status]} /> },
    { key: 'effectiveFrom', header: t.columns.effectiveFrom, render: (p) => formatDate(p.effectiveFrom) },
    { key: 'drafted', header: t.columns.drafted, render: (p) => formatDateTime(p.createdAt) },
    {
      key: 'actions',
      header: t.columns.actions,
      render: (p) => (
        <Button variant="ghost" onClick={() => m.openReview(p)}>
          {m.canApprove && p.status === 'DRAFT' ? t.review : t.view}
        </Button>
      ),
    },
  ];

  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canDraft ? <Button variant="accent" onClick={m.openDraft}>{t.draft}</Button> : null}
      />
      <div className={styles['filters']}>
        <Select label={t.filters.type} options={typeOptions} value={m.type} onChange={(e) => m.changeType(e.target.value)} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(p) => p.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode === 'draft' ? <PolicyFormModal onClose={m.closeModal} /> : null}
      {m.modal.mode === 'review' ? <PolicyReviewModal policy={m.modal.policy} onClose={m.closeModal} /> : null}
    </section>
  );
}
