/** Backend bound: creditPoints is an integer from 1 to 100. */
export const MIN_CREDIT_POINTS = 1;
export const MAX_CREDIT_POINTS = 100;

export const isValidCreditPoints = (points: number): boolean =>
  Number.isInteger(points) && points >= MIN_CREDIT_POINTS && points <= MAX_CREDIT_POINTS;
