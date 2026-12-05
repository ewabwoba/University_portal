import { Link } from 'react-router-dom';
import { ROUTES } from '@/shared/presentation/routes';
import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { STATUS_FILTER_OPTIONS, type StatusFilter } from '@/shared/presentation/content/statusFilter';
import { DepartmentPicker } from '../../../../departments';
import type { Programme } from '../../../domain/entities/Programme';
import { AWARD_TYPES } from '../../../domain/value-objects/programmeRules';
import { ProgrammeFormModal } from '../../components/ProgrammeFormModal';
import { awardLabels, programmeContent as t } from '../../content/programmeContent';
import styles from './ProgrammeListPage.module.css';
import { useProgrammeListPage } from './useProgrammeListPage';

const AWARD_FILTER = [{ value: '', label: t.allAwards }, ...AWARD_TYPES.map((a) => ({ value: a, label: awardLabels[a] }))];

/** View only: renders the model from useProgrammeListPage. */
export function ProgrammeListPage() {
  const m = useProgrammeListPage();

  const columns: DataTableColumn<Programme>[] = [
    { key: 'code', header: t.columns.code, render: (p) => <strong>{p.code}</strong> },
    { key: 'name', header: t.columns.name, render: (p) => p.name },
    { key: 'award', header: t.columns.award, render: (p) => awardLabels[p.awardType] },
    { key: 'duration', header: t.columns.duration, render: (p) => t.years(p.durationYears) },
    { key: 'department', header: t.columns.department, render: (p) => m.departmentName(p.departmentId) ?? t.unknownDepartment },
    { key: 'curriculum', header: t.columns.curriculum, render: (p) => <Link to={`${ROUTES.curriculum}?programme=${encodeURIComponent(p.id)}`}>{t.curriculumVersion(p.currentCurriculumVersion)}</Link> },
    {
      key: 'status',
      header: t.columns.status,
      render: (p) => <StatusBadge tone={p.isActive ? 'success' : 'neutral'} label={p.isActive ? commonContent.status.active : commonContent.status.inactive} />,
    },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (p: Programme) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(p)}>{t.edit}</Button>
              <Button variant="ghost" loading={m.togglingId === p.id} onClick={() => m.toggleActive(p)}>
                {p.isActive ? t.deactivate : t.activate}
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
        <Input label={t.searchLabel} type="search" placeholder={t.searchPlaceholder} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.awardLabel} options={AWARD_FILTER} value={m.award} onChange={(e) => m.changeAward(e.target.value)} />
        <Select label={t.statusLabel} options={STATUS_FILTER_OPTIONS} value={m.status} onChange={(e) => m.changeStatus(e.target.value as StatusFilter)} />
      </div>
      <div className={styles['departmentFilter']}>
        <DepartmentPicker label={t.filterDepartmentLabel} selected={m.departmentFilter} onChange={m.changeDepartmentFilter} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(p) => p.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode !== 'closed' ? (
        <ProgrammeFormModal
          programme={m.modal.mode === 'edit' ? m.modal.entity : null}
          departmentName={m.modal.mode === 'edit' ? (m.departmentName(m.modal.entity.departmentId) ?? t.unknownDepartment) : ''}
          onClose={m.closeModal}
        />
      ) : null}
    </section>
  );
}
