import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createLookupClearanceUseCase } from './application/use-cases/lookupClearance';
import { createClearanceApi } from './infrastructure/api/clearanceApi';
import { HttpClearanceRepository } from './infrastructure/repositories/HttpClearanceRepository';

/** Composition root for fee clearance. */
const repository = new HttpClearanceRepository(createClearanceApi(httpClient));

export const clearanceContainer = { lookup: createLookupClearanceUseCase(repository) } as const;
