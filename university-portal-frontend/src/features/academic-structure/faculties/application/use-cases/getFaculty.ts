import type { UseCase } from '@/shared/application/types/UseCase';
import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyRepository } from '../../domain/repositories/FacultyRepository';

/** Loads one faculty by id (used to show parent names without loading every faculty). */
export function createGetFacultyUseCase(repo: FacultyRepository): UseCase<string, Faculty> {
  return { execute: (id) => repo.get(id) };
}
