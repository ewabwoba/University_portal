import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { ClearanceQuery } from '../../domain/repositories/ClearanceRepository';

/** Wire format. Amounts are integer minor units. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface ClearanceDto {
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly semesterLabel: string;
  readonly cleared: boolean;
  readonly billedMinor: number;
  readonly paidMinor: number;
  readonly decidedAt?: string | null;
  readonly rule?: string | null;
}

export interface ClearanceApi {
  lookup(query: ClearanceQuery): Promise<ClearanceDto>;
}

export function createClearanceApi(http: HttpClient): ClearanceApi {
  return { lookup: (query) => http.get<ClearanceDto>('/fee-clearance', { query: { ...query } }) };
}
