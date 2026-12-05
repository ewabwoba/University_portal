import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import type { ClearanceQuery } from '../../../domain/repositories/ClearanceRepository';
import { percentPaid } from '../../../domain/value-objects/clearanceRules';
import { clearanceContent } from '../../content/clearanceContent';
import { useClearance } from '../../hooks/useClearance';

/** All state and behaviour for ClearancePage. */
export function useClearancePage() {
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [query, setQuery] = useState<ClearanceQuery | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ registrationNumber?: string; semesterId?: string }>({});
  const lookup = useClearance(query);

  const submit = (): void => {
    const errors: { registrationNumber?: string; semesterId?: string } = {};
    if (registrationNumber.trim() === '') errors.registrationNumber = clearanceContent.required;
    if (semesterId === '') errors.semesterId = clearanceContent.required;
    setFieldErrors(errors);
    if (Object.keys(errors).length === 0) setQuery({ registrationNumber: registrationNumber.trim(), semesterId });
  };

  const failure = lookup.error;
  const notFound = isAppError(failure) && failure.kind === 'not_found';
  const error: ErrorView | null = failure && !notFound ? describeAppError(failure) : null;

  return {
    registrationNumber,
    semesterId,
    fieldErrors,
    result: lookup.data ?? null,
    percent: lookup.data ? percentPaid(lookup.data) : 0,
    isChecking: lookup.isFetching,
    notFound,
    error,
    changeRegistrationNumber: setRegistrationNumber,
    changeSemester: setSemesterId,
    submit,
  };
}
