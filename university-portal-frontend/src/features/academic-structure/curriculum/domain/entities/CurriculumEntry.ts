/** One unit placed in a programme's curriculum for a given version (backend curriculum view). */
export interface CurriculumEntry {
  readonly id: string;
  readonly programmeId: string;
  readonly curriculumVersion: number;
  readonly unitId: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly creditPoints: number;
  readonly studyYear: number;
  readonly recommendedSemester: number;
  readonly isCompulsory: boolean;
  /** Ids of OTHER curriculum entries (not unit ids) that must be completed first. */
  readonly prerequisiteIds: readonly string[];
}

export interface Curriculum {
  readonly programmeId: string;
  readonly curriculumVersion: number;
  readonly entries: readonly CurriculumEntry[];
}
