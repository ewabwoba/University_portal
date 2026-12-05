/**
 * The three registration categories are different academic activities and are never merged (BR-06):
 * NORMAL is a standard enrolment, SUPPLEMENTARY is a separate examination opportunity tied to an earlier
 * attempt, RETAKE is a new attempt at a failed unit.
 */
export const REGISTRATION_CATEGORIES = ['NORMAL', 'SUPPLEMENTARY', 'RETAKE'] as const;
export type RegistrationCategory = (typeof REGISTRATION_CATEGORIES)[number];

export const REGISTRATION_STATUSES = ['REGISTERED', 'WITHDRAWN'] as const;
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

/** A unit a student is registered for (backend GET /me/registrations and /registrations). ASSUMED contract. */
export interface Registration {
  readonly id: string;
  readonly category: RegistrationCategory;
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly semesterLabel: string;
  readonly status: RegistrationStatus;
  /** ISO timestamp. */
  readonly registeredAt: string;
  /** The earlier attempt a supplementary or retake registration is traceable to; null for NORMAL. */
  readonly previousAttemptId: string | null;
}

/**
 * A unit the signed-in student could register for in a category. Eligibility (fee clearance, window, prerequisites,
 * capacity, status, previous results) is decided by the backend; the portal shows its reasons.
 */
export interface RegistrationOption {
  readonly offeringId: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly semesterLabel: string;
  readonly category: RegistrationCategory;
  /** Required for SUPPLEMENTARY and RETAKE. */
  readonly previousAttemptId: string | null;
  readonly eligible: boolean;
  /** Reason codes when not eligible, for example FEE_NOT_CLEARED. */
  readonly reasons: readonly string[];
}
