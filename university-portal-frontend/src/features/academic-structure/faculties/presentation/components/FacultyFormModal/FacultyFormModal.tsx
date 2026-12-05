import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { Campus } from '../../../../campuses';
import type { Faculty } from '../../../domain/entities/Faculty';
import { facultyContent as t } from '../../content/facultyContent';
import styles from './FacultyFormModal.module.css';
import { useFacultyFormModal } from './useFacultyFormModal';

export interface FacultyFormModalProps {
  /** Faculty being edited, or null to add one. */
  readonly faculty: Faculty | null;
  /** Campuses to choose from (create) or to display the faculty's campus name (edit). */
  readonly campuses: readonly Campus[];
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function FacultyFormModal({ faculty, campuses, onClose }: FacultyFormModalProps) {
  const { isEdit, register, errors, isSubmitting, formError, onSubmit } = useFacultyFormModal(faculty, onClose);
  const activeCampuses = campuses.filter((c) => c.isActive);
  const campusName = campuses.find((c) => c.id === faculty?.campusId)?.name ?? t.unknownCampus;
  return (
    <Modal title={isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={onSubmit} noValidate>
        {formError ? <ErrorBanner message={formError.message} reference={formError.reference} /> : null}
        {isEdit ? (
          <Input label={t.form.campusLabel} value={campusName} readOnly />
        ) : (
          <>
            <Select
              label={t.form.campusLabel}
              options={[{ value: '', label: t.form.campusPlaceholder }, ...activeCampuses.map((c) => ({ value: c.id, label: `${c.name} (${c.code})` }))]}
              {...register('campusId')}
            />
            {errors.campusId?.message ? <p className={styles['error']}>{errors.campusId.message}</p> : null}
            {activeCampuses.length === 0 ? <p className={styles['hint']}>{t.form.campusHintEmpty}</p> : null}
          </>
        )}
        <Input label={t.form.codeLabel} readOnly={isEdit} error={errors.code?.message} {...register('code')} />
        {isEdit ? null : <p className={styles['hint']}>{t.form.codeHint}</p>}
        <Input label={t.form.nameLabel} error={errors.name?.message} {...register('name')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={isSubmitting}>
            {isEdit ? (isSubmitting ? commonContent.actions.saving : commonContent.actions.save) : (isSubmitting ? t.form.creating : t.form.create)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
