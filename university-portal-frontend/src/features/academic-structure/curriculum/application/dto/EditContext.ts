/** What a write needs to know about the programme and the version being edited. */
export interface EditContext {
  readonly programmeDurationYears: number;
  readonly currentVersion: number;
  readonly curriculumVersion: number;
}
