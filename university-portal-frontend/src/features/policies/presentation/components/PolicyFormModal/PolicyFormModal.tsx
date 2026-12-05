import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select, type SelectOption } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { POLICY_TYPE_KEYS, type PolicyFieldDef, type PolicyTypeKey } from '../../../domain/value-objects/policyTypes';
import { policyContent as t } from '../../content/policyContent';
import { fieldHint, fieldLabel, optionLabel } from '../../content/describePolicy';
import styles from './PolicyFormModal.module.css';
import { usePolicyFormModal } from './usePolicyFormModal';

export interface PolicyFormModalProps {
  readonly onClose: () => void;
}

const TYPE_OPTIONS: readonly SelectOption[] = [
  { value: '', label: t.selectPlaceholder },
  ...POLICY_TYPE_KEYS.map((key) => ({ value: key, label: t.types[key].label })),
];

function optionsFor(field: PolicyFieldDef): readonly SelectOption[] {
  if (field.kind === 'boolean') return [{ value: 'true', label: t.boolean.yes }, { value: 'false', label: t.boolean.no }];
  return [{ value: '', label: t.selectPlaceholder }, ...(field.options ?? []).map((value) => ({ value, label: optionLabel(value) }))];
}

/** View only. Mount to open; unmount to close (form state resets each time). */
export function PolicyFormModal({ onClose }: PolicyFormModalProps) {
  const { typeKey, fields, register, errors, isSubmitting, formError, onSubmit } = usePolicyFormModal(onClose);

  const renderField = (type: PolicyTypeKey, field: PolicyFieldDef) => {
    const name = `parameters.${field.key}` as const;
    const label = fieldLabel(type, field.key);
    const error = errors.parameters?.[field.key]?.message;
    const hint = fieldHint(type, field.key);
    const control = field.kind === 'enum' || field.kind === 'boolean'
      ? <Select label={label} options={optionsFor(field)} {...register(name)} />
      : <Input label={label} error={error} inputMode={field.kind === 'money' ? 'decimal' : 'numeric'} {...register(name)} />;
    return (
      <div key={field.key}>
        {control}
        {hint ? <p className={styles['hint']}>{hint}</p> : null}
        {error && (field.kind === 'enum' || field.kind === 'boolean') ? <p role="alert" className={styles['hint']}>{error}</p> : null}
      </div>
    );
  };

  return (
    <Modal title={t.form.createTitle} onClose={onClose}>
      <form className={styles['form']} onSubmit={onSubmit} noValidate>
        {formError ? <ErrorBanner message={formError.message} reference={formError.reference} /> : null}
        <Select label={t.form.typeLabel} options={TYPE_OPTIONS} {...register('type')} />
        {errors.type?.message ? <p role="alert" className={styles['hint']}>{errors.type.message}</p> : null}
        {typeKey ? <p className={styles['hint']}>{t.types[typeKey].description}</p> : null}
        <Input label={t.form.effectiveFromLabel} type="date" error={errors.effectiveFrom?.message} {...register('effectiveFrom')} />
        <p className={styles['hint']}>{t.form.effectiveFromHint}</p>
        {typeKey ? (
          <>
            <h3 className={styles['heading']}>{t.form.parametersHeading}</h3>
            {fields.map((field) => renderField(typeKey, field))}
          </>
        ) : null}
        <Input label={t.form.noteLabel} error={errors.note?.message} {...register('note')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={isSubmitting}>{isSubmitting ? t.form.creating : t.form.create}</Button>
        </div>
      </form>
    </Modal>
  );
}
