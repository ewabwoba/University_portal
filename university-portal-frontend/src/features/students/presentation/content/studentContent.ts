import type { AdmissionCategory, StudentStatus } from '../../domain/entities/Student';
import { NAME_MAX_LENGTH, STATUS_REASON_MAX_LENGTH, type StudentIssueCode } from '../../domain/value-objects/studentRules';

export const studentContent = {
  title: 'Students',
  description: 'Admit students and maintain their records. Registration numbers are assigned by the system and never reused.',
  admit: 'Admit student',
  filters: { search: 'Search by name, email or registration number', status: 'Status', category: 'Admission category', all: 'All' },
  columns: { regNo: 'Reg. no.', student: 'Student', programme: 'Programme', category: 'Category', status: 'Status', actions: 'Actions' },
  empty: 'No students match these filters.',
  statuses: {
    ACTIVE: 'Active',
    DEFERRED: 'Deferred',
    SUSPENDED: 'Suspended',
    GRADUATED: 'Graduated',
    DISCONTINUED: 'Discontinued',
  } satisfies Record<StudentStatus, string>,
  categories: {
    GOVERNMENT_SPONSORED: 'Government sponsored',
    SELF_SPONSORED: 'Self sponsored',
    INTERNATIONAL: 'International',
    OTHER: 'Other',
  } satisfies Record<AdmissionCategory, string>,
  actions: { contact: 'Edit contact', status: 'Change status' },
  form: {
    title: 'Admit student',
    firstName: 'First name',
    lastName: 'Last name',
    email: 'Email',
    phone: 'Phone (optional)',
    phoneHint: 'With or without country code, for example 0712 345 678 or +254712345678.',
    identityNumber: 'National ID or passport number (optional)',
    identityHint: 'Stored securely by the system and never shown again in this portal.',
    programme: 'Programme',
    campus: 'Campus',
    campusPlaceholder: 'Select a campus',
    category: 'Admission category',
    categoryPlaceholder: 'Select a category',
    admissionDate: 'Admission date',
    submit: 'Admit student',
    submitting: 'Admitting…',
  },
  contactModal: { title: (name: string): string => `Contact details for ${name}` },
  statusModal: {
    title: (name: string): string => `Change status for ${name}`,
    current: (label: string): string => `Current status: ${label}`,
    newStatus: 'New status',
    reason: 'Reason',
    reasonHint: 'Recorded in the audit log.',
    submit: 'Change status',
    unchanged: 'Choose a different status.',
  },
  validation: {
    issue: {
      required: 'This field is required.',
      invalid: 'Enter a valid value.',
      too_long: `Keep this under ${NAME_MAX_LENGTH} characters.`,
    } satisfies Record<StudentIssueCode, string>,
    reasonTooLong: `Keep the reason under ${STATUS_REASON_MAX_LENGTH} characters.`,
  },
} as const;

/** Display text for an admission category; unknown values fall back to the raw text. */
export const admissionCategoryLabel = (category: string): string =>
  (studentContent.categories as Readonly<Record<string, string>>)[category] ?? category;
