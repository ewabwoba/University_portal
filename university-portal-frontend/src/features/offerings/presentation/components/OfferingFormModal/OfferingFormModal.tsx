import { UnitPicker } from '@/features/academic-structure/units';
import { SemesterSelect } from '@/features/calendar';
import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { Offering } from '../../../domain/entities/Offering';
import { MAX_OFFERING_CAPACITY } from '../../../domain/value-objects/offeringRules';
import { offeringContent as t } from '../../content/offeringContent';
import styles from './OfferingFormModal.module.css';
import { useOfferingFormModal } from './useOfferingFormModal';

export interface OfferingFormModalProps {
  /** Offering being edited, or null to add one. */
  readonly offering: Offering | null;
  /** Semester preselected when adding (usually the page's current filter). */
  readonly defaultSemesterId: string;
  readonly onClose: () => void;
}

const EDITABLE_STATUSES = [
  { value: 'OPEN', label: t.status.OPEN },
  { value: 'CLOSED', label: t.status.CLOSED },
] as const;

/** View only. Mount to open; unmount to close. */
export function OfferingFormModal({ offering, defaultSemesterId, onClose }: OfferingFormModalProps) {
  const m = useOfferingFormModal(offering, defaultSemesterId, onClose);
  return (
    <Modal title={m.isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        {offering ? (
          <>
            <Input label={t.form.unitLabel} value={`${offering.unitCode}: ${offering.unitName}`} readOnly />
            <div className={styles['row']}>
              <Input label={t.form.semesterLabel} value={t.semesterCell(offering.academicYearName, offering.semesterName)} readOnly />
              <Input label={t.columns.group} value={offering.classGroup} readOnly />
            </div>
          </>
        ) : (
          <>
            <UnitPicker selected={m.selectedUnit} onChange={m.selectUnit} error={m.errors.unitId?.message} onlyActive />
            <SemesterSelect label={t.form.semesterLabel} value={m.semesterId} onChange={m.setSemesterId} error={m.errors.semesterId?.message} />
            <Input label={t.form.classGroupLabel} maxLength={10} error={m.errors.classGroup?.message} {...m.register('classGroup')} />
            <p className={styles['hint']}>{t.form.classGroupHint}</p>
          </>
        )}
        <div className={styles['row']}>
          <div>
            <Input
              label={t.form.capacityLabel}
              type="number"
              inputMode="numeric"
              min={offering ? Math.max(1, offering.enrolledCount) : 1}
              max={MAX_OFFERING_CAPACITY}
              error={m.errors.capacity?.message}
              {...m.register('capacity')}
            />
            <p className={styles['hint']}>{t.form.capacityHint(offering?.enrolledCount ?? 0)}</p>
          </div>
          {offering ? (
            <div>
              <Select label={t.form.statusLabel} options={EDITABLE_STATUSES} {...m.register('status')} />
              <p className={styles['hint']}>{t.form.statusHint}</p>
            </div>
          ) : null}
        </div>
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
