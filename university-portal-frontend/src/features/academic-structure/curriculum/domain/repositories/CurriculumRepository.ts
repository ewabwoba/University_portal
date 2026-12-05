import type { Curriculum } from '../entities/CurriculumEntry';

export interface NewEntry {
  readonly unitId: string;
  readonly studyYear: number;
  readonly recommendedSemester: number;
  readonly isCompulsory: boolean;
  readonly curriculumVersion: number;
}

export interface EntryChanges {
  readonly studyYear?: number;
  readonly recommendedSemester?: number;
  readonly isCompulsory?: boolean;
}

/**
 * Write methods return nothing on purpose: the backend's write responses do not include unit
 * details, so callers re-read the curriculum instead.
 */
export interface CurriculumRepository {
  view(programmeId: string, version?: number): Promise<Curriculum>;
  addEntry(programmeId: string, input: NewEntry): Promise<void>;
  updateEntry(entryId: string, changes: EntryChanges): Promise<void>;
  removeEntry(entryId: string): Promise<void>;
  setPrerequisites(entryId: string, prerequisiteIds: readonly string[]): Promise<void>;
}
