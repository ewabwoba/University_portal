import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { UnitPicker } from '../../../../units';
import type { EditContext } from '../../../application/dto/EditContext';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { MAX_SEMESTER_IN_YEAR } from '../../../domain/value-objects/curriculumRules';
import { curriculumContent as t } from '../../content/curriculumContent';
import styles from './EntryFormModal.module.css';
import { useEntryFormModal } from './useEntryFormModal';

export interface EntryFormModalProps {
  /** Entry being edited, or null to add a unit. */
  readonly entry: CurriculumEntry | null;
  readonly programmeId: string;
  readonly context: EditContext;
  readonly onClose: () => void;
}

const range = (count: number): number[] => Array.from({ length: count }, (_, i) => i + 1);

/** View only. Mount to open; unmount to close. */
export function EntryFormModal({ entry, programmeId, context, onClose }: EntryFormModalProps) {
  const m = useEntryFormModal(entry, programmeId, context, onClose);
  const yearOptions = range(context.programmeDurationYears).map((n) => ({ value: String(n), label: t.entryForm.year(n) }));
  const semesterOptions = range(MAX_SEMESTER_IN_YEAR).map((n) => ({ value: String(n), label: t.entryForm.semester(n) }));
  return (
    <Modal title={m.isEdit ? t.entryForm.editTitle : t.entryForm.addTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        {entry ? (
          <Input label={t.entryForm.unitLabel} value={`${entry.unitCode}: ${entry.unitName}`} readOnly />
        ) : (
          <UnitPicker selected={m.selectedUnit} onChange={m.selectUnit} error={m.errors.unitId?.message} onlyActive />
        )}
        <div className={styles['row']}>
          <div>
            <Select label={t.entryForm.studyYearLabel} options={yearOptions} {...m.register('studyYear')} />
            {m.errors.studyYear?.message ? <p className={styles['error']}>{m.errors.studyYear.message}</p> : null}
          </div>
          <div>
            <Select label={t.entryForm.semesterLabel} options={semesterOptions} {...m.register('recommendedSemester')} />
            {m.errors.recommendedSemester?.message ? <p className={styles['error']}>{m.errors.recommendedSemester.message}</p> : null}
          </div>
        </div>
        <label className={styles['check']}>
          <input type="checkbox" {...m.register('isCompulsory')} />
          {t.entryForm.compulsoryLabel}
        </label>
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>
            {m.isEdit ? (m.isSubmitting ? commonContent.actions.saving : commonContent.actions.save) : (m.isSubmitting ? t.entryForm.adding : t.entryForm.add)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
