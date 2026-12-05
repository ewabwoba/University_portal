import type { CurriculumEntry } from '../entities/CurriculumEntry';

/** Backend bounds. */
export const MAX_SEMESTER_IN_YEAR = 6;
export const MAX_PREREQUISITES = 30;

export const isValidStudyYear = (year: number, programmeDurationYears: number): boolean =>
  Number.isInteger(year) && year >= 1 && year <= programmeDurationYears;

export const isValidSemester = (semester: number): boolean =>
  Number.isInteger(semester) && semester >= 1 && semester <= MAX_SEMESTER_IN_YEAR;

/** current = live version, next = being prepared, history = older versions (read-only). */
export type VersionStatus = 'current' | 'next' | 'history';

export function versionStatus(version: number, currentVersion: number): VersionStatus {
  if (version === currentVersion) return 'current';
  return version === currentVersion + 1 ? 'next' : 'history';
}

/** Only the current and the next version may be edited. */
export const isEditableVersion = (version: number, currentVersion: number): boolean =>
  versionStatus(version, currentVersion) !== 'history';

/** Versions worth showing: 1 up to the next one. */
export const selectableVersions = (currentVersion: number): number[] =>
  Array.from({ length: currentVersion + 1 }, (_, i) => i + 1);

export interface CurriculumGroup {
  readonly studyYear: number;
  readonly semester: number;
  readonly entries: readonly CurriculumEntry[];
}

/** Groups by year then semester (ascending); compulsory units first, then by code. */
export function groupEntries(entries: readonly CurriculumEntry[]): CurriculumGroup[] {
  const groups = new Map<string, CurriculumEntry[]>();
  for (const entry of entries) {
    const key = `${entry.studyYear}-${entry.recommendedSemester}`;
    groups.set(key, [...(groups.get(key) ?? []), entry]);
  }
  return [...groups.values()]
    .map((list) => ({
      studyYear: list[0]!.studyYear,
      semester: list[0]!.recommendedSemester,
      entries: [...list].sort((a, b) => Number(b.isCompulsory) - Number(a.isCompulsory) || a.unitCode.localeCompare(b.unitCode)),
    }))
    .sort((a, b) => a.studyYear - b.studyYear || a.semester - b.semester);
}

/**
 * True if giving `entryId` these prerequisites would create a loop (including the entry
 * listing itself). Mirrors the backend rule so the UI can block it before sending.
 * Only loops through `entryId` matter because the existing graph is already acyclic.
 */
export function createsPrerequisiteCycle(entries: readonly CurriculumEntry[], entryId: string, prerequisiteIds: readonly string[]): boolean {
  const graph = new Map(entries.map((e) => [e.id, e.prerequisiteIds]));
  const seen = new Set<string>();
  const stack = [...prerequisiteIds];
  while (stack.length > 0) {
    const id = stack.pop()!;
    if (id === entryId) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...(graph.get(id) ?? []));
  }
  return false;
}
