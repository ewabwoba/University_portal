import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { Campus } from '../../../domain/entities/Campus';
import { campusContent as t } from '../../content/campusContent';
import styles from './CampusFormModal.module.css';
import { useCampusFormModal } from './useCampusFormModal';

export interface CampusFormModalProps {
  /** The campus being edited, or null to add a new one. */
  readonly campus: Campus | null;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close (form state resets each time). */
export function CampusFormModal({ campus, onClose }: CampusFormModalProps) {
  const { isEdit, register, errors, isSubmitting, formError, onSubmit } = useCampusFormModal(campus, onClose);
  return (
    <Modal title={isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={onSubmit} noValidate>
        {formError ? <ErrorBanner message={formError.message} reference={formError.reference} /> : null}
        <Input label={t.form.codeLabel} readOnly={isEdit} error={errors.code?.message} {...register('code')} />
        {isEdit ? null : <p className={styles['hint']}>{t.form.codeHint}</p>}
        <Input label={t.form.nameLabel} error={errors.name?.message} {...register('name')} />
        <Input label={t.form.locationLabel} error={errors.location?.message} {...register('location')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={isSubmitting}>
            {isEdit
              ? isSubmitting ? commonContent.actions.saving : commonContent.actions.save
              : isSubmitting ? t.form.creating : t.form.create}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
