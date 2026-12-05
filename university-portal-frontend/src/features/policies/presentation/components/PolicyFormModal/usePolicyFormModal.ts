import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch, type FieldErrors, type Path, type UseFormRegister } from 'react-hook-form';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { defaultRawParameters, isFieldVisible } from '../../../domain/value-objects/policyRules';
import { POLICY_DEFINITIONS, isPolicyTypeKey, type PolicyFieldDef, type PolicyTypeKey } from '../../../domain/value-objects/policyTypes';
import { policyContent } from '../../content/policyContent';
import { policyFormSchema, type PolicyFormValues } from '../../forms/policyFormSchema';
import { useDraftPolicy } from '../../hooks/usePolicies';

export interface PolicyFormModel {
  readonly typeKey: PolicyTypeKey | null;
  /** Fields that apply to the chosen type given the current answers. */
  readonly fields: readonly PolicyFieldDef[];
  readonly register: UseFormRegister<PolicyFormValues>;
  readonly errors: FieldErrors<PolicyFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

const translateIssue = (message: string): string =>
  (policyContent.validation.issue as Readonly<Record<string, string>>)[message] ?? message;

/** Logic for PolicyFormModal: pick a type, fill its declared fields, submit a draft for approval. */
export function usePolicyFormModal(onDone: () => void): PolicyFormModel {
  const draft = useDraftPolicy();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<PolicyFormValues>({
    resolver: zodResolver(policyFormSchema),
    defaultValues: { type: '', effectiveFrom: '', note: '', parameters: {} },
  });
  const type = useWatch({ control: form.control, name: 'type' });
  const raw = useWatch({ control: form.control, name: 'parameters' });
  const typeKey = isPolicyTypeKey(type) ? type : null;
  const fields = typeKey ? POLICY_DEFINITIONS[typeKey].fields.filter((field) => isFieldVisible(field, raw)) : [];

  const register: UseFormRegister<PolicyFormValues> = (name, options) =>
    name === 'type'
      ? form.register(name, {
          ...options,
          onChange: (event: { target: { value: string } }) => {
            const next = event.target.value;
            form.clearErrors('parameters');
            form.setValue('parameters', isPolicyTypeKey(next) ? defaultRawParameters(next) : {});
          },
        })
      : form.register(name, options);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    if (!isPolicyTypeKey(values.type)) return;
    try {
      await draft.mutateAsync({ type: values.type, effectiveFrom: values.effectiveFrom, rawParameters: values.parameters, note: values.note });
      onDone();
    } catch (error) {
      const known: Path<PolicyFormValues>[] = ['effectiveFrom', 'note', ...fields.map((f) => `parameters.${f.key}` as Path<PolicyFormValues>)];
      if (applyFieldErrors(error, form.setError, known, translateIssue) === 0) setFormError(describeAppError(error));
    }
  });

  return { typeKey, fields, register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
