import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { EditContext } from '../../../application/dto/EditContext';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { curriculumContent as t } from '../../content/curriculumContent';
import styles from './PrerequisitesModal.module.css';
import { usePrerequisitesModal } from './usePrerequisitesModal';

export interface PrerequisitesModalProps {
  readonly entry: CurriculumEntry;
  /** All entries of the version being edited. */
  readonly entries: readonly CurriculumEntry[];
  readonly context: EditContext;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function PrerequisitesModal({ entry, entries, context, onClose }: PrerequisitesModalProps) {
  const m = usePrerequisitesModal(entry, entries, context, onClose);
  const copy = t.prerequisitesModal;
  return (
    <Modal title={copy.title(entry.unitCode)} onClose={onClose}>
      <div className={styles['body']}>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <p className={styles['intro']}>{copy.intro}</p>
        {m.options.length === 0 ? (
          <p>{copy.none}</p>
        ) : (
          <fieldset className={styles['list']}>
            <legend className={styles['legend']}>{t.prerequisites}</legend>
            {m.options.map(({ entry: option, checked, wouldLoop }) => (
              <label key={option.id} className={wouldLoop ? `${styles['option']} ${styles['disabled']}` : styles['option']}>
                <input type="checkbox" checked={checked} disabled={wouldLoop} onChange={() => m.toggle(option.id)} />
                <span>
                  {copy.option(option.unitCode, option.unitName, option.studyYear, option.recommendedSemester)}
                  {wouldLoop ? <em className={styles['loop']}> {copy.loopHint}</em> : null}
                </span>
              </label>
            ))}
          </fieldset>
        )}
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button variant="accent" loading={m.isSaving} onClick={() => void m.save()}>
            {m.isSaving ? commonContent.actions.saving : commonContent.actions.save}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
