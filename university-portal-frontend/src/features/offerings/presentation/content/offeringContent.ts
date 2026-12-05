import type { OfferingStatus } from '../../domain/value-objects/offeringRules';

export const offeringContent = {
  title: 'Unit offerings',
  description: 'Units delivered in each semester, with class group and seat capacity.',
  add: 'Add offering',
  filters: { semester: 'Semester', allSemesters: 'All semesters', unit: 'Unit', status: 'Status', allStatuses: 'All statuses' },
  status: { OPEN: 'Open', CLOSED: 'Closed', CANCELLED: 'Cancelled' } satisfies Record<OfferingStatus, string>,
  columns: { unit: 'Unit', semester: 'Semester', group: 'Class group', seats: 'Seats', status: 'Status', actions: 'Actions' },
  semesterCell: (year: string, semester: string): string => `${year}: ${semester}`,
  seats: (enrolled: number, capacity: number, remaining: number): string => `${enrolled} of ${capacity} (${remaining} left)`,
  edit: 'Edit',
  cancel: 'Cancel offering',
  cancelBlocked: 'Cannot cancel while students are enrolled',
  empty: 'No offerings match your filters. Add an offering to open a unit for registration.',
  cancelDialog: {
    title: 'Cancel offering',
    message: (code: string, semester: string): string => `Cancel ${code} in ${semester}? A cancelled offering is final and cannot be reopened.`,
    confirm: 'Cancel offering',
  },
  form: {
    createTitle: 'Add offering',
    editTitle: 'Edit offering',
    unitLabel: 'Unit',
    semesterLabel: 'Semester',
    classGroupLabel: 'Class group (optional)',
    classGroupHint: 'Up to 10 letters or digits. Leave blank for group A. Cannot be changed later.',
    capacityLabel: 'Seat capacity',
    capacityHint: (enrolled: number): string => (enrolled > 0 ? `At least ${enrolled}, the students already enrolled.` : 'Between 1 and 5000.'),
    statusLabel: 'Status',
    statusHint: 'Closed offerings stop accepting new registrations.',
    create: 'Add offering',
    creating: 'Adding…',
  },
  validation: {
    unitRequired: 'Select a unit.',
    semesterRequired: 'Select a semester.',
    classGroupInvalid: 'Use 1 to 10 letters or digits.',
    capacityInvalid: 'Enter a whole number from 1 to 5000.',
    capacityBelow: (enrolled: number): string => `Capacity cannot be lower than the ${enrolled} students already enrolled.`,
  },
  errors: {
    OFFERING_ALREADY_EXISTS: 'This unit already has an offering with this class group in this semester.',
    OFFERING_HAS_ENROLMENTS: 'An offering with enrolled students cannot be cancelled. Move or remove the students first.',
    OFFERING_CANCELLED: 'A cancelled offering cannot be changed.',
    CAPACITY_BELOW_ENROLMENT: 'Capacity cannot be lower than the number of students already enrolled.',
    UNIT_NOT_FOUND: 'That unit no longer exists.',
    SEMESTER_NOT_FOUND: 'That semester no longer exists.',
    PARENT_INACTIVE: 'The unit is inactive. Activate it or choose another unit.',
  },
} as const;

const MESSAGES: Readonly<Record<string, string>> = offeringContent.errors;

/** Rule codes thrown by the application layer, mapped to plain language for form fields. */
export const translateOfferingMessage = (message: string): string => MESSAGES[message] ?? message;
