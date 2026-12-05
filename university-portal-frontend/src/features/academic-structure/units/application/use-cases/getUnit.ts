import type { UseCase } from '@/shared/application/types/UseCase';
import type { Unit } from '../../domain/entities/Unit';
import type { UnitRepository } from '../../domain/repositories/UnitRepository';

export function createGetUnitUseCase(repo: UnitRepository): UseCase<string, Unit> {
  return { execute: (id) => repo.get(id) };
}
