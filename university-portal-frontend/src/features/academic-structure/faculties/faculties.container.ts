import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateFacultyUseCase } from './application/use-cases/createFaculty';
import { createGetFacultyUseCase } from './application/use-cases/getFaculty';
import { createListFacultiesUseCase } from './application/use-cases/listFaculties';
import { createUpdateFacultyUseCase } from './application/use-cases/updateFaculty';
import { createFacultiesApi } from './infrastructure/api/facultiesApi';
import { HttpFacultyRepository } from './infrastructure/repositories/HttpFacultyRepository';

const repository = new HttpFacultyRepository(createFacultiesApi(httpClient));

export const facultyContainer = {
  list: createListFacultiesUseCase(repository),
  get: createGetFacultyUseCase(repository),
  create: createCreateFacultyUseCase(repository),
  update: createUpdateFacultyUseCase(repository),
} as const;
