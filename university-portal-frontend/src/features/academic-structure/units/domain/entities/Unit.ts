/** A teachable unit/course in the catalogue (backend GET /units). Not tied to one programme: curriculum maps units to programmes. */
export interface Unit {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly creditPoints: number;
  readonly isActive: boolean;
}
