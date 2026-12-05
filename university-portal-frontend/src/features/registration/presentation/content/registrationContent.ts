import type { RegistrationCategory, RegistrationStatus } from '../../domain/entities/Registration';

export const registrationContent = {
  my: {
    title: 'Unit registration',
    description: 'Register for units this semester. What you can register for depends on your fee clearance, the registration window, prerequisites and unit capacity.',
    category: 'Registration type',
    optionsHeading: 'Available units',
    optionsEmpty: 'There are no units to show for this registration type.',
    registeredHeading: 'Your registrations',
    registeredEmpty: 'You have not registered for any units yet.',
    columns: { unit: 'Unit', semester: 'Semester', availability: 'Availability', action: 'Action', type: 'Type', status: 'Status', registeredOn: 'Registered' },
    eligible: 'Open for registration',
    register: 'Register',
    registering: 'Registering…',
  },
  list: {
    title: 'Registrations',
    description: 'Unit registrations across students, with normal, supplementary and retake registrations kept distinct.',
    filters: { search: 'Search by registration number, name or unit', semester: 'Semester', category: 'Registration type', status: 'Status', all: 'All', allSemesters: 'All semesters' },
    columns: { student: 'Student', unit: 'Unit', semester: 'Semester', type: 'Type', status: 'Status', registeredOn: 'Registered' },
    empty: 'No registrations match these filters.',
  },
  categories: {
    NORMAL: 'Normal',
    SUPPLEMENTARY: 'Supplementary exam',
    RETAKE: 'Retake',
  } satisfies Record<RegistrationCategory, string>,
  categoryDescriptions: {
    NORMAL: 'A first or standard enrolment in a unit offered this semester.',
    SUPPLEMENTARY: 'A separate examination opportunity linked to an earlier attempt. It is not a new attempt at the unit.',
    RETAKE: 'A new attempt at a unit you failed. Your earlier attempts stay on your record.',
  } satisfies Record<RegistrationCategory, string>,
  statuses: { REGISTERED: 'Registered', WITHDRAWN: 'Withdrawn' } satisfies Record<RegistrationStatus, string>,
  reasons: {
    FEE_NOT_CLEARED: 'Your fees have not met the clearance requirement.',
    WINDOW_CLOSED: 'The registration window is closed.',
    PREREQUISITE_MISSING: 'A prerequisite unit has not been passed.',
    CAPACITY_FULL: 'The unit is full.',
    ALREADY_REGISTERED: 'You are already registered for this unit.',
    NOT_IN_CURRICULUM: 'This unit is not part of your programme.',
    NO_QUALIFYING_ATTEMPT: 'You have no earlier attempt that qualifies.',
    ATTEMPT_LIMIT_REACHED: 'You have used all permitted attempts.',
    STUDENT_NOT_ACTIVE: 'Your student status does not allow registration.',
  } as Readonly<Record<string, string>>,
  errors: {
    notEligible: 'This unit is not available to you right now.',
    missingAttempt: 'This registration needs an earlier attempt to link to, and none was found.',
  },
} as const;

/** Plain-language reason for a backend reason code; unknown codes are shown with the code so they can be reported. */
export const describeReason = (code: string): string => registrationContent.reasons[code] ?? `Not available (${code}).`;
