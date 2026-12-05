import { httpClient } from '@/shared/infrastructure/http/httpClient';
import {
  createDownloadExamCardUseCase,
  createGenerateExamCardUseCase,
  createGetMyEligibilityUseCase,
  createListMyExamCardsUseCase,
  createVerifyExamCardUseCase,
} from './application/use-cases/manageExamCards';
import { createExamCardsApi } from './infrastructure/api/examCardsApi';
import { HttpExamCardRepository } from './infrastructure/repositories/HttpExamCardRepository';

/** Composition root for examinations. */
const repository = new HttpExamCardRepository(createExamCardsApi(httpClient));

export const examContainer = {
  getMyEligibility: createGetMyEligibilityUseCase(repository),
  listMyCards: createListMyExamCardsUseCase(repository),
  generate: createGenerateExamCardUseCase(repository),
  download: createDownloadExamCardUseCase(repository),
  verify: createVerifyExamCardUseCase(repository),
} as const;
