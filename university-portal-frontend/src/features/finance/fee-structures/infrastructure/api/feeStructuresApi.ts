import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { FeeStructureFilters, NewFeeStructure } from '../../domain/repositories/FeeStructureRepository';

/** Wire format. Amounts are integer minor units. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface FeeStructureDto {
  readonly id: string;
  readonly programmeId: string;
  readonly programmeName: string;
  readonly semesterId: string;
  readonly semesterLabel: string;
  readonly category: string;
  readonly campusId?: string | null;
  readonly campusName?: string | null;
  readonly items: readonly { readonly name: string; readonly amountMinor: number }[];
}

export interface FeeStructuresApi {
  list(filters: FeeStructureFilters): Promise<Paginated<FeeStructureDto>>;
  create(input: NewFeeStructure): Promise<FeeStructureDto>;
}

export function createFeeStructuresApi(http: HttpClient): FeeStructuresApi {
  return {
    list: (filters) => http.get<Paginated<FeeStructureDto>>('/fee-structures', { query: { ...filters } }),
    create: (input) => http.post<FeeStructureDto>('/fee-structures', input, { idempotent: true }),
  };
}
