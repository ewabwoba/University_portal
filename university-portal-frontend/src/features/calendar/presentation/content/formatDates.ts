/** Display helpers. Date-only values are formatted in UTC so the browser's zone cannot shift the day. */
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const formatDate = (dateOnly: string): string => dateFormat.format(new Date(`${dateOnly}T00:00:00.000Z`));
export const formatDateTime = (iso: string): string => dateTimeFormat.format(new Date(iso));
