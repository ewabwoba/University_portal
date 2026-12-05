import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Offering } from '../entities/Offering';
import type { OfferingStatus } from '../value-objects/offeringRules';

export interface OfferingFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly semesterId?: string;
  readonly unitId?: string;
  readonly status?: OfferingStatus;
}

export interface NewOffering {
  readonly unitId: string;
  readonly semesterId: string;
  /** Defaults to "A" on the backend when omitted. */
  readonly classGroup?: string;
  readonly capacity: number;
}

/** Unit, semester and class group are immutable. */
export interface OfferingChanges {
  readonly capacity?: number;
  readonly status?: OfferingStatus;
}

export interface OfferingRepository {
  list(filters: OfferingFilters): Promise<Paginated<Offering>>;
  get(id: string): Promise<Offering>;
  create(input: NewOffering): Promise<Offering>;
  update(id: string, changes: OfferingChanges): Promise<Offering>;
}
