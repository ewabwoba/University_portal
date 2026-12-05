import type { CurriculumEntry } from '@/features/academic-structure/curriculum/domain/entities/CurriculumEntry';

/** Builds a curriculum entry for tests; override only what the test cares about. */
export const entry = (id: string, over: Partial<CurriculumEntry> = {}): CurriculumEntry => ({
  id, programmeId: 'p', curriculumVersion: 1, unitId: `u-${id}`, unitCode: id.toUpperCase(), unitName: `Unit ${id}`,
  creditPoints: 3, studyYear: 1, recommendedSemester: 1, isCompulsory: true, prerequisiteIds: [], ...over,
});
