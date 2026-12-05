import { SemesterSelect } from '@/features/calendar';
import { ADMISSION_CATEGORIES, admissionCategoryLabel } from '@/features/students';
import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { FeeStructure } from '../../../domain/entities/FeeStructure';
import { totalOf } from '../../../domain/value-objects/feeStructureRules';
import { FeeStructureFormModal } from '../../components/FeeStructureFormModal';
import { feeStructureContent as t } from '../../content/feeStructureContent';
import styles from './FeeStructureListPage.module.css';
import { useFeeStructureListPage } from './useFeeStructureListPage';

const CATEGORY_FILTER = [
  { value: '', label: t.filters.allCategories },
  ...ADMISSION_CATEGORIES.map((c) => ({ value: c, label: admissionCategoryLabel(c) })),
];

/** View only: renders the model from useFeeStructureListPage. */
export function FeeStructureListPage() {
  const m = useFeeStructureListPage();
  const columns: DataTableColumn<FeeStructure>[] = [
    { key: 'programme', header: t.columns.programme, render: (f) => <strong>{f.programmeName}</strong> },
    { key: 'semester', header: t.columns.semester, render: (f) => f.semesterLabel },
    { key: 'category', header: t.columns.category, render: (f) => admissionCategoryLabel(f.category) },
    { key: 'campus', header: t.columns.campus, render: (f) => f.campusName ?? t.allCampuses },
    {
      key: 'items',
      header: t.columns.items,
      render: (f) => (
        <ul className={styles['items']}>
          {f.items.map((item) => <li key={item.name}>{`${item.name}: ${formatMoney(item.amountMinor)}`}</li>)}
        </ul>
      ),
    },
    { key: 'total', header: t.columns.total, render: (f) => <strong>{formatMoney(totalOf(f.items))}</strong> },
  ];
  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canManage ? <Button variant="accent" onClick={m.openCreate}>{t.add}</Button> : null}
      />
      <div className={styles['filters']}>
        <SemesterSelect label={t.filters.semester} value={m.semesterId} onChange={m.changeSemester} emptyLabel={t.filters.all} />
        <Select label={t.filters.category} options={CATEGORY_FILTER} value={m.category} onChange={(e) => m.changeCategory(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(f) => f.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.creating ? <FeeStructureFormModal onClose={m.closeCreate} /> : null}
    </section>
  );
}
