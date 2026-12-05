import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Offering } from '../../domain/entities/Offering';
import type { OfferingFilters, OfferingRepository } from '../../domain/repositories/OfferingRepository';

/** Drops blank semester and unit filters before calling the backend. */
export function createListOfferingsUseCase(repo: OfferingRepository): UseCase<OfferingFilters, Paginated<Offering>> {
  return {
    execute: ({ semesterId, unitId, ...rest }) =>
      repo.list({ ...rest, ...(semesterId ? { semesterId } : {}), ...(unitId ? { unitId } : {}) }),
  };
}
