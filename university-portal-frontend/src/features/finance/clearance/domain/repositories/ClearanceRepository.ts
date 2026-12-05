import type { ClearanceResult } from '../entities/ClearanceResult';

export interface ClearanceQuery {
  readonly registrationNumber: string;
  readonly semesterId: string;
}

/** Port for clearance lookups. */
export interface ClearanceRepository {
  lookup(query: ClearanceQuery): Promise<ClearanceResult>;
}
