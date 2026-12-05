/** A university campus (backend GET /campuses). */
export interface Campus {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly location: string | null;
  readonly isActive: boolean;
}
