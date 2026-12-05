const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date such as 2027-02-28 (rejects 2027-02-30 and 2027-13-01). */
export function isCalendarDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  // An out-of-range month or day yields an Invalid Date (which throws on toISOString) or rolls over to the next month.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** A Date as the viewer's local calendar day, YYYY-MM-DD (not UTC, so "today" is correct near midnight in Kenya). */
export function toLocalIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
