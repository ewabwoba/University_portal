import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { Unit } from '../../../domain/entities/Unit';
import { MAX_CREDIT_POINTS, MIN_CREDIT_POINTS } from '../../../domain/value-objects/unitRules';
import { unitContent as t } from '../../content/unitContent';
import styles from './UnitFormModal.module.css';
import { useUnitFormModal } from './useUnitFormModal';

export interface UnitFormModalProps {
  /** Unit being edited, or null to add one. */
  readonly unit: Unit | null;
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function UnitFormModal({ unit, onClose }: UnitFormModalProps) {
  const m = useUnitFormModal(unit, onClose);
  return (
    <Modal title={m.isEdit ? t.form.editTitle : t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <Input label={t.form.codeLabel} readOnly={m.isEdit} error={m.errors.code?.message} {...m.register('code')} />
        {m.isEdit ? null : <p className={styles['hint']}>{t.form.codeHint}</p>}
        <Input label={t.form.nameLabel} error={m.errors.name?.message} {...m.register('name')} />
        <Input
          label={t.form.creditsLabel}
          type="number"
          inputMode="numeric"
          min={MIN_CREDIT_POINTS}
          max={MAX_CREDIT_POINTS}
          error={m.errors.creditPoints?.message}
          {...m.register('creditPoints')}
        />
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
