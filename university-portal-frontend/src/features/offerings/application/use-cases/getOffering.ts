import type { UseCase } from '@/shared/application/types/UseCase';
import type { Offering } from '../../domain/entities/Offering';
import type { OfferingRepository } from '../../domain/repositories/OfferingRepository';

export function createGetOfferingUseCase(repo: OfferingRepository): UseCase<string, Offering> {
  return { execute: (id) => repo.get(id) };
}
