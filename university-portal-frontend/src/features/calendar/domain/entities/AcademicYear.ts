/**
 * Calendar entities. Date-only values are `YYYY-MM-DD` strings (never Date objects) so the
 * browser's time zone cannot shift them; date-times are ISO 8601 strings with a zone.
 */
export interface Semester {
  readonly id: string;
  readonly academicYearId: string;
  /** 1 to 6, unique within the year, immutable. */
  readonly sequence: number;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly registrationOpensAt: string;
  readonly registrationClosesAt: string;
  readonly addDropClosesAt: string | null;
}

export interface AcademicYear {
  readonly id: string;
  /** Format 2026/2027 (consecutive years); immutable. */
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly semesters: readonly Semester[];
}

/** The semester in progress today, with its year name (GET /academic-years/current-semester). */
export interface CurrentSemester extends Semester {
  readonly academicYearName: string;
}
