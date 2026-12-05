import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateOfferingUseCase } from './application/use-cases/createOffering';
import { createGetOfferingUseCase } from './application/use-cases/getOffering';
import { createListOfferingsUseCase } from './application/use-cases/listOfferings';
import { createUpdateOfferingUseCase } from './application/use-cases/updateOffering';
import { createOfferingsApi } from './infrastructure/api/offeringsApi';
import { HttpOfferingRepository } from './infrastructure/repositories/HttpOfferingRepository';

const repository = new HttpOfferingRepository(createOfferingsApi(httpClient));

export const offeringContainer = {
  list: createListOfferingsUseCase(repository),
  get: createGetOfferingUseCase(repository),
  create: createCreateOfferingUseCase(repository),
  update: createUpdateOfferingUseCase(repository),
} as const;
