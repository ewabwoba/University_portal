import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { AcademicYear } from '../../../domain/entities/AcademicYear';
import { calendarContent } from '../../content/calendarContent';
import styles from './YearFormModal.module.css';
import { useYearFormModal } from './useYearFormModal';

const t = calendarContent.yearForm;

export interface YearFormModalProps {
  /** Year being edited, or null to add one. */
  readonly year: AcademicYear | null;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function YearFormModal({ year, onClose }: YearFormModalProps) {
  const m = useYearFormModal(year, onClose);
  return (
    <Modal title={m.isEdit ? t.editTitle : t.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <Input label={t.nameLabel} placeholder="2026/2027" readOnly={m.isEdit} error={m.errors.name?.message} {...m.register('name')} />
        {m.isEdit ? null : <p className={styles['hint']}>{t.nameHint}</p>}
        <div className={styles['row']}>
          <Input label={t.startLabel} type="date" error={m.errors.startDate?.message} {...m.register('startDate')} />
          <Input label={t.endLabel} type="date" error={m.errors.endDate?.message} {...m.register('endDate')} />
        </div>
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
