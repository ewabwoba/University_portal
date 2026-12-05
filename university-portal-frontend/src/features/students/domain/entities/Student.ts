/** Admission categories named in BRD 5.1. The institution may add more; the backend is the authority. */
export const ADMISSION_CATEGORIES = ['GOVERNMENT_SPONSORED', 'SELF_SPONSORED', 'INTERNATIONAL', 'OTHER'] as const;
export type AdmissionCategory = (typeof ADMISSION_CATEGORIES)[number];

export const STUDENT_STATUSES = ['ACTIVE', 'DEFERRED', 'SUSPENDED', 'GRADUATED', 'DISCONTINUED'] as const;
export type StudentStatus = (typeof STUDENT_STATUSES)[number];

/**
 * An admitted student (backend GET /students). ASSUMED contract.
 * Personal identifiers (national ID, passport) are deliberately absent: they are sent on admission
 * but never returned to or held by the client (BRD 5.1, Data Protection Act 2019).
 */
export interface Student {
  readonly id: string;
  /** Unique, system-assigned and never reused (BR-01). */
  readonly registrationNumber: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string | null;
  readonly programmeId: string;
  readonly programmeName: string;
  readonly campusId: string;
  readonly campusName: string;
  readonly category: AdmissionCategory;
  readonly status: StudentStatus;
  /** Calendar date, YYYY-MM-DD. */
  readonly admissionDate: string;
}
