import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateProgrammeUseCase } from './application/use-cases/createProgramme';
import { createGetProgrammeUseCase } from './application/use-cases/getProgramme';
import { createListProgrammesUseCase } from './application/use-cases/listProgrammes';
import { createUpdateProgrammeUseCase } from './application/use-cases/updateProgramme';
import { createProgrammesApi } from './infrastructure/api/programmesApi';
import { HttpProgrammeRepository } from './infrastructure/repositories/HttpProgrammeRepository';

const repository = new HttpProgrammeRepository(createProgrammesApi(httpClient));

export const programmeContainer = {
  list: createListProgrammesUseCase(repository),
  get: createGetProgrammeUseCase(repository),
  create: createCreateProgrammeUseCase(repository),
  update: createUpdateProgrammeUseCase(repository),
} as const;
