/** Award types accepted by the backend (AwardType). */
export const AWARD_TYPES = ['CERTIFICATE', 'DIPLOMA', 'BACHELORS', 'POSTGRADUATE_DIPLOMA', 'MASTERS', 'DOCTORATE'] as const;
export type AwardType = (typeof AWARD_TYPES)[number];

export const isAwardType = (value: string): value is AwardType => (AWARD_TYPES as readonly string[]).includes(value);

/** Backend bound: durationYears is an integer from 1 to 8. */
export const MIN_PROGRAMME_YEARS = 1;
export const MAX_PROGRAMME_YEARS = 8;

export const isValidDuration = (years: number): boolean =>
  Number.isInteger(years) && years >= MIN_PROGRAMME_YEARS && years <= MAX_PROGRAMME_YEARS;
