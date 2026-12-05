/** A department belonging to one faculty (backend GET /departments). */
export interface Department {
  readonly id: string;
  readonly facultyId: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}
