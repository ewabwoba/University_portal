import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateFeeStructureUseCase, createListFeeStructuresUseCase } from './application/use-cases/manageFeeStructures';
import { createFeeStructuresApi } from './infrastructure/api/feeStructuresApi';
import { HttpFeeStructureRepository } from './infrastructure/repositories/HttpFeeStructureRepository';

/** Composition root for fee structures. */
const repository = new HttpFeeStructureRepository(createFeeStructuresApi(httpClient));

export const feeStructureContainer = {
  list: createListFeeStructuresUseCase(repository),
  create: createCreateFeeStructureUseCase(repository),
} as const;
