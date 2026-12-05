import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useFileDownload } from '@/shared/presentation/hooks/useFileDownload';
import { NO_ELIGIBLE_UNITS_CODE } from '../../../application/use-cases/manageExamCards';
import type { ExamCard } from '../../../domain/entities/ExamCard';
import { canGenerateCard } from '../../../domain/value-objects/examCardRules';
import { examContainer } from '../../../examinations.container';
import { examContent } from '../../content/examContent';
import { useGenerateExamCard, useMyEligibility, useMyExamCards } from '../../hooks/useExamCards';

/** All state and behaviour for MyExamCardPage. */
export function useMyExamCardPage() {
  const [semesterId, setSemesterId] = useState('');
  const [downloadingRef, setDownloadingRef] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<ErrorView | null>(null);
  const eligibility = useMyEligibility(semesterId);
  const cards = useMyExamCards();
  const generate = useGenerateExamCard();
  const file = useFileDownload();
  const entries = eligibility.data ?? [];

  const generateCard = async (): Promise<void> => {
    setGenerateError(null);
    try {
      await generate.mutateAsync({ semesterId, entries });
    } catch (error) {
      setGenerateError(isAppError(error) && error.code === NO_ELIGIBLE_UNITS_CODE
        ? { message: examContent.errors.noneEligible }
        : describeAppError(error));
    }
  };

  const downloadCard = async (card: ExamCard): Promise<void> => {
    setDownloadingRef(card.reference);
    try {
      await file.download(() => examContainer.download.execute(card));
    } finally {
      setDownloadingRef(null);
    }
  };

  return {
    semesterId,
    changeSemester: setSemesterId,
    entries,
    eligibilityLoading: semesterId !== '' && eligibility.isPending,
    canGenerate: semesterId !== '' && canGenerateCard(entries),
    isGenerating: generate.isPending,
    generateCard,
    cards: cards.data ?? [],
    cardsLoading: cards.isPending,
    downloadingRef,
    downloadCard,
    error: generateError ?? file.error ?? (eligibility.error ? describeAppError(eligibility.error) : null) ?? (cards.error ? describeAppError(cards.error) : null),
  };
}
