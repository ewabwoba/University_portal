import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { MISSING_ATTEMPT_CODE, NOT_ELIGIBLE_CODE } from '../../../application/use-cases/manageRegistrations';
import { REGISTRATION_CATEGORIES, type RegistrationCategory, type RegistrationOption } from '../../../domain/entities/Registration';
import { canRegister } from '../../../domain/value-objects/registrationRules';
import { registrationContent } from '../../content/registrationContent';
import { useMyRegistrations, useRegisterForUnit, useRegistrationOptions } from '../../hooks/useRegistrations';

const isCategory = (value: string): value is RegistrationCategory => (REGISTRATION_CATEGORIES as readonly string[]).includes(value);
const optionKey = (option: RegistrationOption): string => `${option.category}:${option.offeringId}:${option.previousAttemptId ?? ''}`;

/** All state and behaviour for MyRegistrationPage. */
export function useMyRegistrationPage() {
  const [category, setCategory] = useState<RegistrationCategory>('NORMAL');
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<ErrorView | null>(null);
  const options = useRegistrationOptions(category);
  const mine = useMyRegistrations();
  const register = useRegisterForUnit();

  const submit = async (option: RegistrationOption): Promise<void> => {
    setActionError(null);
    setPendingKey(optionKey(option));
    try {
      await register.mutateAsync(option);
    } catch (error) {
      if (isAppError(error) && error.code === NOT_ELIGIBLE_CODE) setActionError({ message: registrationContent.errors.notEligible });
      else if (isAppError(error) && error.code === MISSING_ATTEMPT_CODE) setActionError({ message: registrationContent.errors.missingAttempt });
      else setActionError(describeAppError(error));
    } finally {
      setPendingKey(null);
    }
  };

  return {
    category,
    categories: REGISTRATION_CATEGORIES,
    changeCategory: (value: string): void => { if (isCategory(value)) { setCategory(value); setActionError(null); } },
    options: options.data ?? [],
    optionsLoading: options.isPending,
    optionsError: options.error ? describeAppError(options.error) : null,
    registrations: mine.data ?? [],
    registrationsLoading: mine.isPending,
    registrationsError: mine.error ? describeAppError(mine.error) : null,
    actionError,
    canRegister,
    isPending: (option: RegistrationOption): boolean => pendingKey === optionKey(option),
    isBusy: pendingKey !== null,
    optionKey,
    submit,
  };
}
