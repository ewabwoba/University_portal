const pad = (n: number): string => String(n).padStart(2, '0');

/** `<input type="datetime-local">` value (local time) to an ISO 8601 UTC string; '' when empty or invalid. */
export function toIsoFromLocalInput(local: string): string {
  const date = new Date(local);
  return local === '' || Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/** ISO 8601 string to a `datetime-local` input value in the user's local time; '' when empty or invalid. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
