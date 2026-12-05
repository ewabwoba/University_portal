import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createCreateUnitUseCase } from './application/use-cases/createUnit';
import { createGetUnitUseCase } from './application/use-cases/getUnit';
import { createListUnitsUseCase } from './application/use-cases/listUnits';
import { createUpdateUnitUseCase } from './application/use-cases/updateUnit';
import { createUnitsApi } from './infrastructure/api/unitsApi';
import { HttpUnitRepository } from './infrastructure/repositories/HttpUnitRepository';

const repository = new HttpUnitRepository(createUnitsApi(httpClient));

export const unitContainer = {
  list: createListUnitsUseCase(repository),
  get: createGetUnitUseCase(repository),
  create: createCreateUnitUseCase(repository),
  update: createUpdateUnitUseCase(repository),
} as const;
