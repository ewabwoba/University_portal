import { Button } from '@/shared/presentation/components/Button';
import { ConfirmDialog } from '@/shared/presentation/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { LoadingState } from '@/shared/presentation/components/LoadingState';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { ProgrammePicker } from '../../../../programmes';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { EntryFormModal } from '../../components/EntryFormModal';
import { PrerequisitesModal } from '../../components/PrerequisitesModal';
import { curriculumContent as t } from '../../content/curriculumContent';
import styles from './CurriculumPage.module.css';
import { useCurriculumPage } from './useCurriculumPage';

/** View only: renders the model from useCurriculumPage. */
export function CurriculumPage() {
  const m = useCurriculumPage();

  const columns: DataTableColumn<CurriculumEntry>[] = [
    {
      key: 'unit',
      header: t.columns.unit,
      render: (e) => (<><strong>{e.unitCode}</strong> <span className={styles['unitName']}>{e.unitName}</span></>),
    },
    { key: 'credits', header: t.columns.credits, render: (e) => e.creditPoints },
    {
      key: 'type',
      header: t.columns.type,
      render: (e) => <StatusBadge tone={e.isCompulsory ? 'success' : 'neutral'} label={e.isCompulsory ? t.compulsory : t.elective} />,
    },
    {
      key: 'prerequisites',
      header: t.columns.prerequisites,
      render: (e) => (e.prerequisiteIds.length === 0 ? t.noPrerequisites : e.prerequisiteIds.map((id) => m.codeOf(id) ?? '?').join(', ')),
    },
    ...(m.editable
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (e: CurriculumEntry) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(e)}>{t.edit}</Button>
              <Button variant="ghost" onClick={() => m.openPrerequisites(e)}>{t.prerequisites}</Button>
              <Button variant="ghost" onClick={() => m.openRemove(e)}>{t.remove}</Button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.editable ? <Button variant="accent" onClick={m.openAdd}>{t.addUnit}</Button> : null}
      />
      <div className={styles['controls']}>
        <ProgrammePicker selected={m.programme} onChange={m.selectProgramme} />
        {m.programme && m.version !== undefined ? (
          <Select
            label={t.versionLabel}
            value={String(m.version)}
            onChange={(e) => m.changeVersion(Number(e.target.value))}
            options={m.versionOptions.map((o) => ({ value: String(o.version), label: t.versionOption(o.version, o.status) }))}
          />
        ) : null}
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      {m.isLoadingProgramme ? <LoadingState label={t.loading} /> : null}
      {!m.programme && !m.isLoadingProgramme ? <p className={styles['hint']}>{t.chooseProgramme}</p> : null}
      {m.programme && m.status ? (
        <p className={styles['note']}>
          {t.versionNote[m.status]} {t.summary(m.entries.length, m.totalCredits)}
        </p>
      ) : null}
      {m.programme && m.isLoading ? <LoadingState label={t.loading} /> : null}
      {m.programme && !m.isLoading && m.groups.length === 0 && !m.error ? <p className={styles['hint']}>{t.empty}</p> : null}
      {m.groups.map((group) => (
        <div key={`${group.studyYear}-${group.semester}`} className={styles['group']}>
          <h2 className={styles['groupTitle']}>{t.groupTitle(group.studyYear, group.semester)}</h2>
          <DataTable columns={columns} rows={group.entries} getRowKey={(e) => e.id} />
        </div>
      ))}

      {m.context && m.programme && m.modal.mode === 'add' ? (
        <EntryFormModal entry={null} programmeId={m.programme.id} context={m.context} onClose={m.closeModal} />
      ) : null}
      {m.context && m.programme && m.modal.mode === 'edit' ? (
        <EntryFormModal entry={m.modal.entry} programmeId={m.programme.id} context={m.context} onClose={m.closeModal} />
      ) : null}
      {m.context && m.modal.mode === 'prerequisites' ? (
        <PrerequisitesModal entry={m.modal.entry} entries={m.entries} context={m.context} onClose={m.closeModal} />
      ) : null}
      {m.modal.mode === 'remove' ? (
        <ConfirmDialog
          title={t.removeDialog.title}
          message={t.removeDialog.message(m.modal.entry.unitCode)}
          confirmLabel={t.removeDialog.confirm}
          isBusy={m.isRemoving}
          error={m.removeError}
          onConfirm={() => m.modal.mode === 'remove' && m.confirmRemove(m.modal.entry)}
          onClose={m.closeModal}
        />
      ) : null}
    </section>
  );
}
