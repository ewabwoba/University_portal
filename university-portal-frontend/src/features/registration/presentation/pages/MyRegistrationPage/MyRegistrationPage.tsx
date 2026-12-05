import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { Registration, RegistrationOption } from '../../../domain/entities/Registration';
import { RegistrationCategoryBadge } from '../../components/RegistrationCategoryBadge';
import { describeReason, registrationContent as t } from '../../content/registrationContent';
import styles from './MyRegistrationPage.module.css';
import { useMyRegistrationPage } from './useMyRegistrationPage';

/** View only: renders the model from useMyRegistrationPage. */
export function MyRegistrationPage() {
  const m = useMyRegistrationPage();
  const text = t.my;
  const categoryOptions = m.categories.map((c) => ({ value: c, label: t.categories[c] }));

  const optionColumns: DataTableColumn<RegistrationOption>[] = [
    { key: 'unit', header: text.columns.unit, render: (o) => (<><strong>{o.unitCode}</strong><span className={styles['sub']}>{o.unitName}</span></>) },
    { key: 'semester', header: text.columns.semester, render: (o) => o.semesterLabel },
    {
      key: 'availability',
      header: text.columns.availability,
      render: (o) => o.eligible
        ? text.eligible
        : <ul className={styles['reasons']}>{o.reasons.map((code) => <li key={code}>{describeReason(code)}</li>)}</ul>,
    },
    {
      key: 'action',
      header: text.columns.action,
      render: (o) => (
        <Button variant="accent" disabled={!m.canRegister(o) || m.isBusy} loading={m.isPending(o)} onClick={() => void m.submit(o)}>
          {m.isPending(o) ? text.registering : text.register}
        </Button>
      ),
    },
  ];

  const registeredColumns: DataTableColumn<Registration>[] = [
    { key: 'unit', header: text.columns.unit, render: (r) => (<><strong>{r.unitCode}</strong><span className={styles['sub']}>{r.unitName}</span></>) },
    { key: 'semester', header: text.columns.semester, render: (r) => r.semesterLabel },
    { key: 'type', header: text.columns.type, render: (r) => <RegistrationCategoryBadge category={r.category} /> },
    { key: 'status', header: text.columns.status, render: (r) => <StatusBadge tone={r.status === 'REGISTERED' ? 'success' : 'neutral'} label={t.statuses[r.status]} /> },
    { key: 'registeredOn', header: text.columns.registeredOn, render: (r) => formatDateTime(r.registeredAt) },
  ];

  const error = m.actionError ?? m.optionsError ?? m.registrationsError;
  return (
    <section>
      <PageHeader title={text.title} description={text.description} />
      <div className={styles['category']}>
        <Select label={text.category} options={categoryOptions} value={m.category} onChange={(e) => m.changeCategory(e.target.value)} />
      </div>
      <p className={styles['about']}>{t.categoryDescriptions[m.category]}</p>
      {error ? <ErrorBanner message={error.message} reference={error.reference} /> : null}
      <h2 className={styles['heading']}>{text.optionsHeading}</h2>
      <DataTable columns={optionColumns} rows={m.options} getRowKey={m.optionKey} isLoading={m.optionsLoading} emptyMessage={text.optionsEmpty} />
      <h2 className={styles['heading']}>{text.registeredHeading}</h2>
      <DataTable columns={registeredColumns} rows={m.registrations} getRowKey={(r) => r.id} isLoading={m.registrationsLoading} emptyMessage={text.registeredEmpty} />
    </section>
  );
}
