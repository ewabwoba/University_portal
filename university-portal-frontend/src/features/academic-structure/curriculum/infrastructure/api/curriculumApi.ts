import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { EntryChanges, NewEntry } from '../../domain/repositories/CurriculumRepository';

/** Wire format of a curriculum view entry (backend CurriculumEntryView). */
export interface CurriculumEntryDto {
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
  readonly prerequisiteIds: readonly string[];
}

export interface CurriculumViewDto {
  readonly programmeId: string;
  readonly curriculumVersion: number;
  readonly entries: readonly CurriculumEntryDto[];
}

export interface CurriculumApi {
  view(programmeId: string, version?: number): Promise<CurriculumViewDto>;
  addEntry(programmeId: string, input: NewEntry): Promise<unknown>;
  updateEntry(entryId: string, changes: EntryChanges): Promise<unknown>;
  removeEntry(entryId: string): Promise<void>;
  setPrerequisites(entryId: string, prerequisiteIds: readonly string[]): Promise<unknown>;
}

const enc = encodeURIComponent;

export function createCurriculumApi(http: HttpClient): CurriculumApi {
  return {
    view: (programmeId, version) =>
      http.get<CurriculumViewDto>(`/programmes/${enc(programmeId)}/curriculum`, { query: { version } }),
    addEntry: (programmeId, input) => http.post<unknown>(`/programmes/${enc(programmeId)}/curriculum`, input, { idempotent: true }),
    updateEntry: (entryId, changes) => http.patch<unknown>(`/curriculum-entries/${enc(entryId)}`, changes),
    removeEntry: (entryId) => http.delete<void>(`/curriculum-entries/${enc(entryId)}`),
    setPrerequisites: (entryId, prerequisiteIds) => http.put<unknown>(`/curriculum-entries/${enc(entryId)}/prerequisites`, { prerequisiteIds }),
  };
}
