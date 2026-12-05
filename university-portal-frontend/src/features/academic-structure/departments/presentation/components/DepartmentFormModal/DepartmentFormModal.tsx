import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { FacultyPicker } from '../../../../faculties';
import type { Department } from '../../../domain/entities/Department';
import { departmentContent as t } from '../../content/departmentContent';
import styles from './DepartmentFormModal.module.css';
import { useDepartmentFormModal } from './useDepartmentFormModal';

export interface DepartmentFormModalProps {
  /** Department being edited, or null to add one. */
  readonly department: Department | null;
  /** Name of the department's faculty, shown read-only when editing. */
  readonly facultyName: string;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function DepartmentFormModal({ department, facultyName, onClose }: DepartmentFormModalProps) {
  const m = useDepartmentFormModal(department, onClose);
  return (
    <Modal title={m.isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        {m.isEdit ? (
          <Input label={t.form.facultyLabel} value={facultyName} readOnly />
        ) : (
          <FacultyPicker selected={m.selectedFaculty} onChange={m.selectFaculty} error={m.errors.facultyId?.message} onlyActive />
        )}
        <Input label={t.form.codeLabel} readOnly={m.isEdit} error={m.errors.code?.message} {...m.register('code')} />
        {m.isEdit ? null : <p className={styles['hint']}>{t.form.codeHint}</p>}
        <Input label={t.form.nameLabel} error={m.errors.name?.message} {...m.register('name')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>
            {m.isEdit ? (m.isSubmitting ? commonContent.actions.saving : commonContent.actions.save) : (m.isSubmitting ? t.form.creating : t.form.create)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
