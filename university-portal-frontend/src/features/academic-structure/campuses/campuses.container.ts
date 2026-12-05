import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateCampusUseCase } from './application/use-cases/createCampus';
import { createListCampusesUseCase } from './application/use-cases/listCampuses';
import { createUpdateCampusUseCase } from './application/use-cases/updateCampus';
import { createCampusesApi } from './infrastructure/api/campusesApi';
import { HttpCampusRepository } from './infrastructure/repositories/HttpCampusRepository';

/** Composition root for campuses. Copy this file's shape for faculties, departments, programmes and units. */
const repository = new HttpCampusRepository(createCampusesApi(httpClient));

export const campusContainer = {
  list: createListCampusesUseCase(repository),
  create: createCreateCampusUseCase(repository),
  update: createUpdateCampusUseCase(repository),
} as const;
