import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { CardVerification, ExamCard, ExamEligibilityEntry } from '../../domain/entities/ExamCard';
import type { ExamCardRepository } from '../../domain/repositories/ExamCardRepository';
import { canGenerateCard, isCardUsable, isPlausibleReference, pdfFilename } from '../../domain/value-objects/examCardRules';

export const NO_ELIGIBLE_UNITS_CODE = 'EXAM_NO_ELIGIBLE_UNITS';
export const CARD_REVOKED_CODE = 'EXAM_CARD_REVOKED';

export interface GenerateCardInput {
  readonly semesterId: string;
  /** The eligibility the student is looking at, used to refuse an empty card before any request. */
  readonly entries: readonly ExamEligibilityEntry[];
}

export interface DownloadedCard {
  readonly blob: Blob;
  readonly filename: string;
}

export function createGetMyEligibilityUseCase(repo: ExamCardRepository): UseCase<string, readonly ExamEligibilityEntry[]> {
  return {
    async execute(semesterId) {
      if (semesterId === '') {
        throw new AppError({ kind: 'validation', message: 'Choose a semester.', fieldErrors: [{ field: 'semesterId', messages: ['required'] }] });
      }
      return repo.getMyEligibility(semesterId);
    },
  };
}

export function createListMyExamCardsUseCase(repo: ExamCardRepository): UseCase<void, readonly ExamCard[]> {
  return { execute: () => repo.listMyCards() };
}

/** Generates an exam card. Refuses when nothing is eligible (BR-09); the backend re-validates eligibility itself. */
export function createGenerateExamCardUseCase(repo: ExamCardRepository): UseCase<GenerateCardInput, ExamCard> {
  return {
    async execute({ semesterId, entries }) {
      if (!canGenerateCard(entries)) {
        throw new AppError({ kind: 'conflict', message: 'No unit is eligible for examination.', code: NO_ELIGIBLE_UNITS_CODE });
      }
      return repo.generateMyCard(semesterId);
    },
  };
}

/** Downloads the card PDF with a predictable filename. A revoked card cannot be downloaded. */
export function createDownloadExamCardUseCase(repo: ExamCardRepository): UseCase<ExamCard, DownloadedCard> {
  return {
    async execute(card) {
      if (!isCardUsable(card)) throw new AppError({ kind: 'conflict', message: 'This exam card has been revoked.', code: CARD_REVOKED_CODE });
      return { blob: await repo.downloadCardPdf(card.reference), filename: pdfFilename(card) };
    },
  };
}

/** Public verification. A malformed code is answered as not found without calling the API. */
export function createVerifyExamCardUseCase(repo: ExamCardRepository): UseCase<string, CardVerification> {
  return {
    async execute(reference) {
      const code = reference.trim();
      if (!isPlausibleReference(code)) throw new AppError({ kind: 'not_found', message: 'No exam card matches this code.' });
      return repo.verify(code);
    },
  };
}
