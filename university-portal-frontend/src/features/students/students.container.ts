import { httpClient } from '@/shared/infrastructure/http/httpClient';
import {
  createAdmitStudentUseCase,
  createChangeStudentStatusUseCase,
  createListStudentsUseCase,
  createUpdateStudentContactUseCase,
} from './application/use-cases/manageStudents';
import { createStudentsApi } from './infrastructure/api/studentsApi';
import { HttpStudentRepository } from './infrastructure/repositories/HttpStudentRepository';

/** Composition root for the students feature. */
const repository = new HttpStudentRepository(createStudentsApi(httpClient));

export const studentContainer = {
  list: createListStudentsUseCase(repository),
  admit: createAdmitStudentUseCase(repository),
  updateContact: createUpdateStudentContactUseCase(repository),
  changeStatus: createChangeStudentStatusUseCase(repository),
} as const;
