const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** "2026-12-04" (a calendar date) -> locale text, without timezone drift. */
export const formatDate = (isoDate: string): string => dateFormat.format(new Date(`${isoDate}T00:00:00Z`));

/** ISO timestamp -> locale date and time in the viewer's timezone. */
export const formatDateTime = (isoTimestamp: string): string => dateTimeFormat.format(new Date(isoTimestamp));
