import { useParams } from 'react-router-dom';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { isCardUsable } from '../../../domain/value-objects/examCardRules';
import { useVerifyExamCard } from '../../hooks/useExamCards';

/** All state and behaviour for VerifyExamCardPage: reads the code from the address and looks it up. */
export function useVerifyExamCardPage() {
  const { reference = '' } = useParams<{ reference: string }>();
  const lookup = useVerifyExamCard(reference);
  const failure = lookup.error;
  const notFound = isAppError(failure) && failure.kind === 'not_found';
  const error: ErrorView | null = failure && !notFound ? describeAppError(failure) : null;
  return {
    isLoading: lookup.isPending,
    result: lookup.data ?? null,
    valid: lookup.data ? isCardUsable(lookup.data) : false,
    notFound,
    error,
  };
}
