import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateDepartmentUseCase } from './application/use-cases/createDepartment';
import { createGetDepartmentUseCase } from './application/use-cases/getDepartment';
import { createListDepartmentsUseCase } from './application/use-cases/listDepartments';
import { createUpdateDepartmentUseCase } from './application/use-cases/updateDepartment';
import { createDepartmentsApi } from './infrastructure/api/departmentsApi';
import { HttpDepartmentRepository } from './infrastructure/repositories/HttpDepartmentRepository';

const repository = new HttpDepartmentRepository(createDepartmentsApi(httpClient));

export const departmentContainer = {
  list: createListDepartmentsUseCase(repository),
  get: createGetDepartmentUseCase(repository),
  create: createCreateDepartmentUseCase(repository),
  update: createUpdateDepartmentUseCase(repository),
} as const;
