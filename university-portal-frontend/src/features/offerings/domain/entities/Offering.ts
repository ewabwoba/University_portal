import type { OfferingStatus } from '../value-objects/offeringRules';

/**
 * A unit delivered in a semester (backend GET /offerings).
 * NOTE: the backend has no lecturer on an offering yet (requirement FR-06 mentions lecturer assignment).
 */
export interface Offering {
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
