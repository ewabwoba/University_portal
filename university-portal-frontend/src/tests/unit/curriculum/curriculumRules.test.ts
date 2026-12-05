import { describe, expect, it } from 'vitest';
import { entry } from './fixtures';
import {
  createsPrerequisiteCycle, groupEntries, isEditableVersion, isValidSemester, isValidStudyYear, selectableVersions, versionStatus,
} from '@/features/academic-structure/curriculum/domain/value-objects/curriculumRules';

describe('bounds', () => {
  it('limits study year to the programme length and semester to 1..6', () => {
    expect([0, 1, 4, 5].map((y) => isValidStudyYear(y, 4))).toEqual([false, true, true, false]);
    expect([0, 1, 6, 7, 1.5].map(isValidSemester)).toEqual([false, true, true, false, false]);
  });
});

describe('versions', () => {
  it('classifies current, next and history', () => {
    expect([1, 2, 3, 4].map((v) => versionStatus(v, 2))).toEqual(['history', 'current', 'next', 'history']);
  });
  it('allows editing only current and next', () => {
    expect([1, 2, 3, 4].map((v) => isEditableVersion(v, 2))).toEqual([false, true, true, false]);
  });
  it('offers versions 1 up to the next one', () => {
    expect(selectableVersions(2)).toEqual([1, 2, 3]);
  });
});

describe('groupEntries', () => {
  it('orders by year then semester, compulsory first then code', () => {
    const groups = groupEntries([
      entry('c', { studyYear: 2, recommendedSemester: 1 }),
      entry('b', { isCompulsory: false }),
      entry('a'),
      entry('d', { studyYear: 1, recommendedSemester: 2 }),
    ]);
    expect(groups.map((g) => [g.studyYear, g.semester])).toEqual([[1, 1], [1, 2], [2, 1]]);
    expect(groups[0]!.entries.map((e) => e.id)).toEqual(['a', 'b']);
  });
  it('returns nothing for no entries', () => {
    expect(groupEntries([])).toEqual([]);
  });
});

describe('createsPrerequisiteCycle', () => {
  const chain = [entry('a'), entry('b', { prerequisiteIds: ['a'] }), entry('c', { prerequisiteIds: ['b'] })];
  it('detects a direct loop, an indirect loop and self-reference', () => {
    expect(createsPrerequisiteCycle(chain, 'a', ['b'])).toBe(true);
    expect(createsPrerequisiteCycle(chain, 'a', ['c'])).toBe(true);
    expect(createsPrerequisiteCycle(chain, 'a', ['a'])).toBe(true);
  });
  it('allows valid prerequisites, including diamonds', () => {
    expect(createsPrerequisiteCycle(chain, 'c', ['a', 'b'])).toBe(false);
    expect(createsPrerequisiteCycle(chain, 'b', [])).toBe(false);
  });
});
