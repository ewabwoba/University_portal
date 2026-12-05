import { UnitPicker } from '@/features/academic-structure/units';
import { SemesterSelect } from '@/features/calendar';
import { Button } from '@/shared/presentation/components/Button';
import { ConfirmDialog } from '@/shared/presentation/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import type { Offering } from '../../../domain/entities/Offering';
import { OFFERING_STATUSES, canCancel, isCancelled } from '../../../domain/value-objects/offeringRules';
import { OfferingFormModal } from '../../components/OfferingFormModal';
import { offeringContent as t } from '../../content/offeringContent';
import styles from './OfferingListPage.module.css';
import { useOfferingListPage } from './useOfferingListPage';

const STATUS_FILTER = [{ value: '', label: t.filters.allStatuses }, ...OFFERING_STATUSES.map((s) => ({ value: s, label: t.status[s] }))];

/** View only: renders the model from useOfferingListPage. */
export function OfferingListPage() {
  const m = useOfferingListPage();

  const columns: DataTableColumn<Offering>[] = [
    { key: 'unit', header: t.columns.unit, render: (o) => (<><strong>{o.unitCode}</strong> <span className={styles['muted']}>{o.unitName}</span></>) },
    { key: 'semester', header: t.columns.semester, render: (o) => t.semesterCell(o.academicYearName, o.semesterName) },
    { key: 'group', header: t.columns.group, render: (o) => o.classGroup },
    { key: 'seats', header: t.columns.seats, render: (o) => t.seats(o.enrolledCount, o.capacity, o.seatsRemaining) },
    { key: 'status', header: t.columns.status, render: (o) => <StatusBadge tone={o.status === 'OPEN' ? 'success' : 'neutral'} label={t.status[o.status]} /> },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (o: Offering) =>
            isCancelled(o) ? null : (
              <div className={styles['rowActions']}>
                <Button variant="ghost" onClick={() => m.openEdit(o)}>{t.edit}</Button>
                <Button variant="ghost" disabled={!canCancel(o)} title={canCancel(o) ? undefined : t.cancelBlocked} onClick={() => m.openCancel(o)}>
                  {t.cancel}
                </Button>
              </div>
            ),
        }]
      : []),
  ];

  return (
    <section>
      <PageHeader title={t.title} description={t.description} actions={m.canManage ? <Button variant="accent" onClick={m.openCreate}>{t.add}</Button> : null} />
      <div className={styles['filters']}>
        <SemesterSelect label={t.filters.semester} emptyLabel={t.filters.allSemesters} value={m.semesterId} onChange={m.changeSemester} />
        <UnitPicker label={t.filters.unit} selected={m.unit} onChange={m.changeUnit} />
        <Select label={t.filters.status} options={STATUS_FILTER} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(o) => o.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode === 'create' ? <OfferingFormModal offering={null} defaultSemesterId={m.semesterId} onClose={m.closeModal} /> : null}
      {m.modal.mode === 'edit' ? <OfferingFormModal offering={m.modal.offering} defaultSemesterId="" onClose={m.closeModal} /> : null}
      {m.modal.mode === 'cancel' ? (
        <ConfirmDialog
          title={t.cancelDialog.title}
          message={t.cancelDialog.message(m.modal.offering.unitCode, t.semesterCell(m.modal.offering.academicYearName, m.modal.offering.semesterName))}
          confirmLabel={t.cancelDialog.confirm}
          isBusy={m.isCancelling}
          error={m.cancelError}
          onConfirm={() => m.modal.mode === 'cancel' && m.confirmCancel(m.modal.offering)}
          onClose={m.closeModal}
        />
      ) : null}
    </section>
  );
}
