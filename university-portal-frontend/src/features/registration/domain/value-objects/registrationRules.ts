import type { RegistrationCategory, RegistrationOption } from '../entities/Registration';

/**
 * Supplementary and retake registrations must be traceable to a qualifying earlier attempt (BR-07, BR-08);
 * a normal registration stands on its own.
 */
export const requiresPreviousAttempt = (category: RegistrationCategory): boolean => category !== 'NORMAL';

/** True when the option can be submitted: the backend says eligible and any required attempt link is present. */
export function canRegister(option: RegistrationOption): boolean {
  if (!option.eligible) return false;
  return !requiresPreviousAttempt(option.category) || option.previousAttemptId !== null;
}
