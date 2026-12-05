import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewOffering, OfferingChanges, OfferingFilters } from '../../domain/repositories/OfferingRepository';
import type { OfferingStatus } from '../../domain/value-objects/offeringRules';

/** Wire format of an offering (backend OfferingView). */
export interface OfferingDto {
  readonly id: string;
  readonly unitId: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly semesterId: string;
  readonly semesterName: string;
  readonly academicYearName: string;
  readonly classGroup: string;
  readonly capacity: number;
  readonly enrolledCount: number;
  readonly seatsRemaining: number;
  readonly status: OfferingStatus;
}

export interface OfferingsApi {
  list(filters: OfferingFilters): Promise<Paginated<OfferingDto>>;
  get(id: string): Promise<OfferingDto>;
  create(input: NewOffering): Promise<OfferingDto>;
  update(id: string, changes: OfferingChanges): Promise<OfferingDto>;
}

export function createOfferingsApi(http: HttpClient): OfferingsApi {
  return {
    list: (filters) => http.get<Paginated<OfferingDto>>('/offerings', { query: { ...filters } }),
    get: (id) => http.get<OfferingDto>(`/offerings/${encodeURIComponent(id)}`),
    create: (input) => http.post<OfferingDto>('/offerings', input, { idempotent: true }),
    update: (id, changes) => http.patch<OfferingDto>(`/offerings/${encodeURIComponent(id)}`, changes),
  };
}
