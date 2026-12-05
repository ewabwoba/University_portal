import type { SemesterIssueCode, SemesterPhase, YearDateIssue } from '../../domain/value-objects/calendarRules';

export const calendarContent = {
  title: 'Academic calendar',
  description: 'Academic years and their semesters, including registration windows.',
  addYear: 'Add academic year',
  empty: 'No academic years yet. Add the first one to set up the calendar.',
  current: {
    heading: 'Current semester',
    none: 'No semester is in progress today.',
    summary: (year: string, name: string): string => `${year}, ${name}`,
  },
  year: {
    dates: (start: string, end: string): string => `${start} to ${end}`,
    semesterCount: (n: number): string => `${n} of 6 semesters`,
    editDates: 'Edit dates',
    addSemester: 'Add semester',
    noSemesters: 'No semesters yet.',
  },
  columns: { sequence: 'No.', name: 'Name', dates: 'Dates', registration: 'Registration window', addDrop: 'Add/drop deadline', status: 'Status', actions: 'Actions' },
  noAddDrop: 'Not set',
  edit: 'Edit',
  window: (opens: string, closes: string): string => `${opens} to ${closes}`,
  phase: {
    inProgress: 'In progress',
    registrationOpen: 'Registration open',
    upcoming: 'Upcoming',
    ended: 'Ended',
  } satisfies Record<SemesterPhase, string>,
  semesterSelect: { placeholder: 'Select a semester', loading: 'Loading semesters…', optionLabel: (year: string, semester: string): string => `${year}: ${semester}` },
  yearForm: {
    createTitle: 'Add academic year',
    editTitle: 'Edit academic year',
    nameLabel: 'Name',
    nameHint: 'Two consecutive years, for example 2026/2027. Cannot be changed later.',
    startLabel: 'Start date',
    endLabel: 'End date',
    create: 'Add academic year',
    creating: 'Adding…',
  },
  semesterForm: {
    createTitle: (year: string): string => `Add semester to ${year}`,
    editTitle: (year: string): string => `Edit semester in ${year}`,
    sequenceLabel: 'Semester number',
    sequenceOption: (n: number): string => `Semester ${n}`,
    sequenceHint: 'Cannot be changed later.',
    nameLabel: 'Name',
    startLabel: 'Start date',
    endLabel: 'End date',
    opensLabel: 'Registration opens',
    closesLabel: 'Registration closes',
    addDropLabel: 'Add/drop deadline (optional)',
    timeHint: 'Times are in your local time zone.',
    addDropLockedHint: 'This deadline can be changed but not removed.',
    create: 'Add semester',
    creating: 'Adding…',
  },
  validation: {
    nameRequired: 'Enter a name.',
    dateRequired: 'Choose a date.',
    dateTimeRequired: 'Choose a date and time.',
    yearName: 'Use two consecutive years, for example 2026/2027.',
    year: {
      dateInvalid: 'Enter a valid date.',
      endBeforeStart: 'The end date must be after the start date.',
      tooLong: 'An academic year cannot be longer than 400 days.',
    } satisfies Record<YearDateIssue, string>,
    semestersOutside: 'Existing semesters would fall outside these dates.',
    semester: {
      dateInvalid: 'Enter a valid date.',
      endBeforeStart: 'The end date must be after the start date.',
      outsideYear: 'The semester must fall within the academic year.',
      registrationOrder: 'Registration must close after it opens.',
      registrationPastEnd: 'Registration must close before the semester ends.',
      addDropOutOfRange: 'The deadline must be between registration opening and the end of the semester.',
      overlap: 'These dates overlap another semester.',
      sequenceInvalid: 'Choose a semester number from 1 to 6.',
      sequenceTaken: 'That semester number is already used in this year.',
    } satisfies Record<SemesterIssueCode, string>,
    addDropRequired: 'The deadline cannot be removed once set.',
  },
  errors: {
    ACADEMIC_YEAR_OVERLAP: 'These dates overlap another academic year.',
    SEMESTER_OVERLAP: 'These dates overlap another semester.',
    SEMESTER_ALREADY_EXISTS: 'That semester number already exists in this academic year.',
    ACADEMIC_YEAR_INVALID: 'Check the academic year name and dates.',
    SEMESTER_INVALID: 'Check the semester dates and times.',
  },
} as const;

/** Rule codes thrown by the application layer, mapped to plain language for form fields. */
const FIELD_MESSAGES: Readonly<Record<string, string>> = {
  nameFormat: calendarContent.validation.yearName,
  semestersOutside: calendarContent.validation.semestersOutside,
  ...calendarContent.validation.year,
  ...calendarContent.validation.semester,
};

export const translateCalendarMessage = (message: string): string => FIELD_MESSAGES[message] ?? message;
