import type { Paginated } from '@/shared/domain/types/Paginated';
import type { FeeItem, FeeStructure } from '../entities/FeeStructure';

export interface FeeStructureFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly semesterId?: string;
  readonly category?: string;
}

export interface NewFeeStructure {
  readonly programmeId: string;
  readonly semesterId: string;
  readonly category: string;
  readonly campusId?: string;
  readonly items: readonly FeeItem[];
}

/** Port for fee structures. Implemented in infrastructure/repositories. */
export interface FeeStructureRepository {
  list(filters: FeeStructureFilters): Promise<Paginated<FeeStructure>>;
  create(input: NewFeeStructure): Promise<FeeStructure>;
}
