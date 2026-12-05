/** A faculty belonging to one campus (backend GET /faculties). */
export interface Faculty {
  readonly id: string;
  readonly campusId: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}
