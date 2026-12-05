import type { UseCase } from '@/shared/application/types/UseCase';
import type { Department } from '../../domain/entities/Department';
import type { DepartmentRepository } from '../../domain/repositories/DepartmentRepository';

/** Loads one department by id (used to show parent names without loading every department). */
export function createGetDepartmentUseCase(repo: DepartmentRepository): UseCase<string, Department> {
  return { execute: (id) => repo.get(id) };
}
