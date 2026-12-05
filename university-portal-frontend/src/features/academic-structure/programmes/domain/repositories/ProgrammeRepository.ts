import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Programme } from '../entities/Programme';
import type { AwardType } from '../value-objects/programmeRules';

export interface ProgrammeFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
  readonly departmentId?: string;
  readonly awardType?: AwardType;
}

export interface NewProgramme {
  readonly departmentId: string;
  readonly code: string;
  readonly name: string;
  readonly awardType: AwardType;
  readonly durationYears: number;
}

/** Department, code and award type are immutable. Curriculum version switching belongs to the curriculum feature. */
export interface ProgrammeChanges {
  readonly name?: string;
  readonly durationYears?: number;
  readonly isActive?: boolean;
}

export interface ProgrammeRepository {
  list(filters: ProgrammeFilters): Promise<Paginated<Programme>>;
  get(id: string): Promise<Programme>;
  create(input: NewProgramme): Promise<Programme>;
  update(id: string, changes: ProgrammeChanges): Promise<Programme>;
}
