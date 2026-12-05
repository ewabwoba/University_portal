import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm, useWatch, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { type Unit } from '@/features/academic-structure/units';
import type { ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { Offering } from '../../../domain/entities/Offering';
import { isOfferingStatus } from '../../../domain/value-objects/offeringRules';
import { translateOfferingMessage } from '../../content/offeringContent';
import { describeOfferingError } from '../../content/describeOfferingError';
import { OFFERING_FORM_FIELDS, buildOfferingFormSchema, type OfferingFormValues } from '../../forms/offeringFormSchema';
import { useCreateOffering, useUpdateOffering } from '../../hooks/useOfferings';

export interface OfferingFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<OfferingFormValues>;
  readonly errors: FieldErrors<OfferingFormValues>;
  readonly semesterId: string;
  readonly setSemesterId: (id: string) => void;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly selectedUnit: Unit | null;
  readonly selectUnit: (unit: Unit | null) => void;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for OfferingFormModal: add when `offering` is null, otherwise edit capacity and open/closed status. */
export function useOfferingFormModal(offering: Offering | null, defaultSemesterId: string, onDone: () => void): OfferingFormModel {
  const isEdit = offering !== null;
  const create = useCreateOffering();
  const update = useUpdateOffering();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const schema = useMemo(() => buildOfferingFormSchema(isEdit ? 'edit' : 'create', offering), [isEdit, offering]);
  const form = useForm<OfferingFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      unitId: offering?.unitId ?? '',
      semesterId: offering?.semesterId ?? defaultSemesterId,
      classGroup: offering?.classGroup ?? '',
      capacity: offering ? String(offering.capacity) : '',
      status: offering?.status ?? 'OPEN',
    },
  });

  const semesterId = useWatch({ control: form.control, name: 'semesterId' });

  const selectUnit = (unit: Unit | null): void => {
    setSelectedUnit(unit);
    form.setValue('unitId', unit?.id ?? '', { shouldValidate: form.formState.isSubmitted });
  };
  const setSemesterId = (id: string): void => form.setValue('semesterId', id, { shouldValidate: form.formState.isSubmitted });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const capacity = Number(values.capacity);
    try {
      if (offering) {
        await update.mutateAsync({ offering, changes: { capacity, ...(isOfferingStatus(values.status) ? { status: values.status } : {}) } });
      } else {
        await create.mutateAsync({ unitId: values.unitId, semesterId: values.semesterId, classGroup: values.classGroup, capacity });
      }
      onDone();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, OFFERING_FORM_FIELDS, translateOfferingMessage) === 0) setFormError(describeOfferingError(error));
    }
  });

  return {
    isEdit, register: form.register, errors: form.formState.errors, semesterId, setSemesterId,
    isSubmitting: form.formState.isSubmitting, formError, selectedUnit, selectUnit, onSubmit,
  };
}
