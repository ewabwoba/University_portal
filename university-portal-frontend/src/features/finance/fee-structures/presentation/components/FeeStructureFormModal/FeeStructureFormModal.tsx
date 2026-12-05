import { ProgrammePicker } from '@/features/academic-structure';
import { SemesterSelect } from '@/features/calendar';
import { ADMISSION_CATEGORIES, admissionCategoryLabel } from '@/features/students';
import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import { feeStructureContent as t } from '../../content/feeStructureContent';
import styles from './FeeStructureFormModal.module.css';
import { useFeeStructureFormModal } from './useFeeStructureFormModal';

export interface FeeStructureFormModalProps {
  readonly onClose: () => void;
}

const CATEGORY_OPTIONS = [
  { value: '', label: t.form.categoryPlaceholder },
  ...ADMISSION_CATEGORIES.map((c) => ({ value: c, label: admissionCategoryLabel(c) })),
];

/** View only. Mount to open; unmount to close. */
export function FeeStructureFormModal({ onClose }: FeeStructureFormModalProps) {
  const m = useFeeStructureFormModal(onClose);
  const { register, setValue, watch, formState: { errors } } = m.form;
  const campusOptions = [{ value: '', label: t.allCampuses }, ...m.campusOptions];
  return (
    <Modal title={t.form.title} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <ProgrammePicker selected={m.programme} onChange={m.selectProgramme} label={t.form.programme} onlyActive error={errors.programmeId?.message} />
        <div className={styles['row']}>
          <SemesterSelect label={t.form.semester} value={watch('semesterId')} onChange={(id) => setValue('semesterId', id, { shouldValidate: m.form.formState.isSubmitted })} error={errors.semesterId?.message} />
          <Select label={t.form.category} options={CATEGORY_OPTIONS} {...register('category')} />
        </div>
        {errors.category?.message ? <p role="alert" className={styles['error']}>{errors.category.message}</p> : null}
        <Select label={t.form.campus} options={campusOptions} {...register('campusId')} />
        <h3 className={styles['heading']}>{t.form.itemsHeading}</h3>
        <p className={styles['hint']}>{t.form.itemNameHint}</p>
        {m.items.fields.map((field, index) => (
          <div key={field.id} className={styles['item']}>
            <Input label={t.form.itemName} error={errors.items?.[index]?.name?.message} {...register(`items.${index}.name`)} />
            <Input label={t.form.itemAmount} inputMode="decimal" error={errors.items?.[index]?.amount?.message} {...register(`items.${index}.amount`)} />
            <Button type="button" variant="ghost" className={styles['remove']} aria-label={t.form.removeItem(index + 1)} onClick={() => m.items.remove(index)}>×</Button>
          </div>
        ))}
        {errors.items?.root?.message ?? errors.items?.message ? <p role="alert" className={styles['error']}>{errors.items?.root?.message ?? errors.items?.message}</p> : null}
        <div><Button type="button" variant="ghost" onClick={() => m.items.append({ name: '', amount: '' })}>{t.form.addItem}</Button></div>
        <div className={styles['total']}><span>{t.form.total}</span><span>{formatMoney(m.total)}</span></div>
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>{m.isSubmitting ? t.form.submitting : t.form.submit}</Button>
        </div>
      </form>
    </Modal>
  );
}
