import { describe, expect, it } from 'vitest';
import { isCalendarDate } from '@/shared/domain/value-objects/calendarDate';
import { isValidEmail } from '@/shared/domain/value-objects/email';

describe('isValidEmail', () => {
  it('accepts ordinary addresses', () => {
    expect(isValidEmail('jane.doe@uni.ac.ke')).toBe(true);
  });
  it('rejects missing parts, spaces and over-long values', () => {
    for (const bad of ['', 'jane', 'jane@', '@uni.ac.ke', 'jane@uni', 'ja ne@uni.ac.ke', `${'a'.repeat(250)}@x.co`]) {
      expect(isValidEmail(bad)).toBe(false);
    }
  });
});

describe('isCalendarDate', () => {
  it('accepts leap days only in leap years and rejects impossible dates', () => {
    expect(isCalendarDate('2028-02-29')).toBe(true);
    expect(isCalendarDate('2027-02-29')).toBe(false);
    expect(isCalendarDate('2027-13-01')).toBe(false);
    expect(isCalendarDate('2027-4-1')).toBe(false);
  });
});
