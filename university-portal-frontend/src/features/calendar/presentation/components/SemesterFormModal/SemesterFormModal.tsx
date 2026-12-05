import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { AcademicYear, Semester } from '../../../domain/entities/AcademicYear';
import { calendarContent } from '../../content/calendarContent';
import styles from './SemesterFormModal.module.css';
import { useSemesterFormModal } from './useSemesterFormModal';

const t = calendarContent.semesterForm;

export interface SemesterFormModalProps {
  readonly year: AcademicYear;
  /** Semester being edited, or null to add one. */
  readonly semester: Semester | null;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function SemesterFormModal({ year, semester, onClose }: SemesterFormModalProps) {
  const m = useSemesterFormModal(year, semester, onClose);
  const e = m.errors;
  return (
    <Modal title={m.isEdit ? t.editTitle(year.name) : t.createTitle(year.name)} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <div className={styles['row']}>
          {semester ? (
            <Input label={t.sequenceLabel} value={t.sequenceOption(semester.sequence)} readOnly />
          ) : (
            <div>
              <Select label={t.sequenceLabel} options={m.freeNumbers.map((n) => ({ value: String(n), label: t.sequenceOption(n) }))} {...m.register('sequence')} />
              {e.sequence?.message ? <p className={styles['error']}>{e.sequence.message}</p> : <p className={styles['hint']}>{t.sequenceHint}</p>}
            </div>
          )}
          <Input label={t.nameLabel} error={e.name?.message} {...m.register('name')} />
        </div>
        <div className={styles['row']}>
          <Input label={t.startLabel} type="date" error={e.startDate?.message} {...m.register('startDate')} />
          <Input label={t.endLabel} type="date" error={e.endDate?.message} {...m.register('endDate')} />
        </div>
        <div className={styles['row']}>
          <Input label={t.opensLabel} type="datetime-local" error={e.registrationOpensAt?.message} {...m.register('registrationOpensAt')} />
          <Input label={t.closesLabel} type="datetime-local" error={e.registrationClosesAt?.message} {...m.register('registrationClosesAt')} />
        </div>
        <Input label={t.addDropLabel} type="datetime-local" error={e.addDropClosesAt?.message} {...m.register('addDropClosesAt')} />
        <p className={styles['hint']}>{t.timeHint}{semester?.addDropClosesAt ? ` ${t.addDropLockedHint}` : ''}</p>
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>
            {m.isEdit ? (m.isSubmitting ? commonContent.actions.saving : commonContent.actions.save) : (m.isSubmitting ? t.creating : t.create)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
