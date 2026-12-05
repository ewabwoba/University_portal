/**
 * Money is held as integer minor units (e.g. cents) so currency is never subject to
 * floating point error (BR-04, BR-05). Conversion happens only at the form/display edge.
 */
export type MinorUnits = number;

const DECIMAL_PATTERN = /^\d+(\.\d{1,2})?$/;

/** Parses a user-typed decimal amount ("1500", "1500.5") into minor units; null when invalid. */
export function parseMoney(input: string): MinorUnits | null {
  const text = input.trim();
  if (!DECIMAL_PATTERN.test(text)) return null;
  const [whole = '0', fraction = ''] = text.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

/** Minor units back to a plain decimal string for editing ("150050" -> "1500.50"). */
export function toDecimalString(amount: MinorUnits): string {
  const whole = Math.trunc(amount / 100);
  const fraction = String(Math.abs(amount % 100)).padStart(2, '0');
  return `${whole}.${fraction}`;
}
