import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createAddEntryUseCase } from './application/use-cases/addEntry';
import { createRemoveEntryUseCase } from './application/use-cases/removeEntry';
import { createSetPrerequisitesUseCase } from './application/use-cases/setPrerequisites';
import { createUpdateEntryUseCase } from './application/use-cases/updateEntry';
import { createViewCurriculumUseCase } from './application/use-cases/viewCurriculum';
import { createCurriculumApi } from './infrastructure/api/curriculumApi';
import { HttpCurriculumRepository } from './infrastructure/repositories/HttpCurriculumRepository';

const repository = new HttpCurriculumRepository(createCurriculumApi(httpClient));

export const curriculumContainer = {
  view: createViewCurriculumUseCase(repository),
  addEntry: createAddEntryUseCase(repository),
  updateEntry: createUpdateEntryUseCase(repository),
  removeEntry: createRemoveEntryUseCase(repository),
  setPrerequisites: createSetPrerequisitesUseCase(repository),
} as const;
