import type { UseCase } from '@/shared/application/types/UseCase';
import type { Curriculum } from '../../domain/entities/CurriculumEntry';
import type { CurriculumRepository } from '../../domain/repositories/CurriculumRepository';

export interface ViewCurriculumInput {
  readonly programmeId: string;
  /** Omit for the programme's current version. */
  readonly version?: number;
}

export function createViewCurriculumUseCase(repo: CurriculumRepository): UseCase<ViewCurriculumInput, Curriculum> {
  return { execute: ({ programmeId, version }) => repo.view(programmeId, version) };
}
