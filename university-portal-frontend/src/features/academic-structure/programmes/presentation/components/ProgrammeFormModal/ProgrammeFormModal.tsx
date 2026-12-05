import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { DepartmentPicker } from '../../../../departments';
import type { Programme } from '../../../domain/entities/Programme';
import { AWARD_TYPES } from '../../../domain/value-objects/programmeRules';
import { awardLabels, programmeContent as t } from '../../content/programmeContent';
import styles from './ProgrammeFormModal.module.css';
import { useProgrammeFormModal } from './useProgrammeFormModal';

export interface ProgrammeFormModalProps {
  /** Programme being edited, or null to add one. */
  readonly programme: Programme | null;
  /** Name of the programme's department, shown read-only when editing. */
  readonly departmentName: string;
  readonly onClose: () => void;
}

const AWARD_OPTIONS = [{ value: '', label: t.form.awardPlaceholder }, ...AWARD_TYPES.map((a) => ({ value: a, label: awardLabels[a] }))];

/** View only. Mount to open; unmount to close. */
export function ProgrammeFormModal({ programme, departmentName, onClose }: ProgrammeFormModalProps) {
  const m = useProgrammeFormModal(programme, onClose);
  return (
    <Modal title={m.isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        {m.isEdit ? (
          <Input label={t.form.departmentLabel} value={departmentName} readOnly />
        ) : (
          <DepartmentPicker selected={m.selectedDepartment} onChange={m.selectDepartment} error={m.errors.departmentId?.message} onlyActive />
        )}
        <Input label={t.form.codeLabel} readOnly={m.isEdit} error={m.errors.code?.message} {...m.register('code')} />
        {m.isEdit ? null : <p className={styles['hint']}>{t.form.codeHint}</p>}
        <Input label={t.form.nameLabel} error={m.errors.name?.message} {...m.register('name')} />
        <div className={styles['row']}>
          {m.isEdit ? (
            <Input label={t.form.awardLabel} value={programme ? awardLabels[programme.awardType] : ''} readOnly />
          ) : (
            <div>
              <Select label={t.form.awardLabel} options={AWARD_OPTIONS} {...m.register('awardType')} />
              {m.errors.awardType?.message ? <p className={styles['error']}>{m.errors.awardType.message}</p> : <p className={styles['hint']}>{t.form.awardHint}</p>}
            </div>
          )}
          <Input label={t.form.durationLabel} type="number" inputMode="numeric" min={1} max={8} error={m.errors.durationYears?.message} {...m.register('durationYears')} />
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
