import { ProgrammePicker } from '@/features/academic-structure';
import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { ADMISSION_CATEGORIES } from '../../../domain/entities/Student';
import { studentContent as t } from '../../content/studentContent';
import styles from './StudentFormModal.module.css';
import { useStudentFormModal } from './useStudentFormModal';

export interface StudentFormModalProps {
  readonly onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: '', label: t.form.categoryPlaceholder },
  ...ADMISSION_CATEGORIES.map((c) => ({ value: c, label: t.categories[c] })),
];

/** View only. Mount to open; unmount to close. */
export function StudentFormModal({ onClose }: StudentFormModalProps) {
  const m = useStudentFormModal(onClose);
  const { register, formState: { errors } } = m.form;
  const campusOptions = [{ value: '', label: t.form.campusPlaceholder }, ...m.campusOptions];
  return (
    <Modal title={t.form.title} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <div className={styles['row']}>
          <Input label={t.form.firstName} error={errors.firstName?.message} {...register('firstName')} />
          <Input label={t.form.lastName} error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input label={t.form.email} type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Input label={t.form.phone} type="tel" error={errors.phone?.message} {...register('phone')} />
        <p className={styles['hint']}>{t.form.phoneHint}</p>
        <Input label={t.form.identityNumber} autoComplete="off" error={errors.identityNumber?.message} {...register('identityNumber')} />
        <p className={styles['hint']}>{t.form.identityHint}</p>
        <ProgrammePicker selected={m.programme} onChange={m.selectProgramme} label={t.form.programme} onlyActive error={errors.programmeId?.message} />
        <div className={styles['row']}>
          <Select label={t.form.campus} options={campusOptions} {...register('campusId')} />
          <Select label={t.form.category} options={CATEGORY_OPTIONS} {...register('category')} />
        </div>
        {errors.campusId?.message ? <p role="alert" className={styles['error']}>{errors.campusId.message}</p> : null}
        {errors.category?.message ? <p role="alert" className={styles['error']}>{errors.category.message}</p> : null}
        <Input label={t.form.admissionDate} type="date" error={errors.admissionDate?.message} {...register('admissionDate')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>{m.isSubmitting ? t.form.submitting : t.form.submit}</Button>
        </div>
      </form>
    </Modal>
  );
}
