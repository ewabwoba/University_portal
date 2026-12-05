import type { UseCase } from '@/shared/application/types/UseCase';
import type { Programme } from '../../domain/entities/Programme';
import type { ProgrammeRepository } from '../../domain/repositories/ProgrammeRepository';

export function createGetProgrammeUseCase(repo: ProgrammeRepository): UseCase<string, Programme> {
  return { execute: (id) => repo.get(id) };
}
