import type { MinorUnits } from '@/shared/domain/value-objects/money';

export interface FeeItem {
  readonly name: string;
  readonly amountMinor: MinorUnits;
}

/**
 * What a group of students is charged in one semester (BRD 5.2): tuition, registration, examination and
 * other items, set by programme, semester, student category and optionally campus. ASSUMED contract.
 */
export interface FeeStructure {
  readonly id: string;
  readonly programmeId: string;
  readonly programmeName: string;
  readonly semesterId: string;
  readonly semesterLabel: string;
  /** Student category as issued by the backend (matches the admission categories). */
  readonly category: string;
  readonly campusId: string | null;
  readonly campusName: string | null;
  readonly items: readonly FeeItem[];
}
