import type { AwardType } from '../value-objects/programmeRules';

/** A degree/diploma programme owned by one department (backend GET /programmes). */
export interface Programme {
  readonly id: string;
  readonly departmentId: string;
  readonly code: string;
  readonly name: string;
  readonly awardType: AwardType;
  readonly durationYears: number;
  readonly currentCurriculumVersion: number;
  readonly isActive: boolean;
}
