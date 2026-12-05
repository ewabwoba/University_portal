import { httpClient } from '@/shared/infrastructure/http/httpClient';
import {
  createListMyRegistrationsUseCase,
  createListRegistrationOptionsUseCase,
  createListRegistrationsUseCase,
  createRegisterForUnitUseCase,
} from './application/use-cases/manageRegistrations';
import { createRegistrationsApi } from './infrastructure/api/registrationsApi';
import { HttpRegistrationRepository } from './infrastructure/repositories/HttpRegistrationRepository';

/** Composition root for registration. */
const repository = new HttpRegistrationRepository(createRegistrationsApi(httpClient));

export const registrationContainer = {
  listMine: createListMyRegistrationsUseCase(repository),
  listOptions: createListRegistrationOptionsUseCase(repository),
  register: createRegisterForUnitUseCase(repository),
  list: createListRegistrationsUseCase(repository),
} as const;
