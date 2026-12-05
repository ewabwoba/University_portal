import { httpClient } from '@/shared/infrastructure/http/httpClient';
import {
  createAssignRolesUseCase,
  createChangeUserStatusUseCase,
  createCreateUserUseCase,
  createListRolesUseCase,
  createListUsersUseCase,
} from './application/use-cases/manageUsers';
import { createUserAdminApi } from './infrastructure/api/userAdminApi';
import { HttpUserAdminRepository } from './infrastructure/repositories/HttpUserAdminRepository';

/** Composition root for user administration (kept apart from the sign-in container so each stays small). */
const repository = new HttpUserAdminRepository(createUserAdminApi(httpClient));

export const userAdminContainer = {
  list: createListUsersUseCase(repository),
  create: createCreateUserUseCase(repository),
  assignRoles: createAssignRolesUseCase(repository),
  changeStatus: createChangeUserStatusUseCase(repository),
  listRoles: createListRolesUseCase(repository),
} as const;
