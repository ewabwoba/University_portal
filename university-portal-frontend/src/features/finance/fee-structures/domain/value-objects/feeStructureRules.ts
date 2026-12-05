import { parseMoney, type MinorUnits } from '@/shared/domain/value-objects/money';
import type { FeeItem } from '../entities/FeeStructure';

export type FeeIssueCode = 'required' | 'invalid' | 'duplicate' | 'too_long';
export const ITEM_NAME_MAX_LENGTH = 80;

export interface RawFeeItem {
  readonly name: string;
  readonly amount: string;
}

export interface RawFeeStructure {
  readonly programmeId: string;
  readonly semesterId: string;
  readonly category: string;
  readonly items: readonly RawFeeItem[];
}

export interface FeeStructureValidation {
  /** Parsed items; complete only when `issues` is empty. */
  readonly items: readonly FeeItem[];
  /** One code per failing field, keyed `programmeId`, `semesterId`, `category`, `items`, `items.<i>.name`, `items.<i>.amount`. */
  readonly issues: Readonly<Record<string, FeeIssueCode>>;
}

/** Sum of fee items in minor units. */
export const totalOf = (items: readonly FeeItem[]): MinorUnits => items.reduce((sum, item) => sum + item.amountMinor, 0);

/**
 * Validates a fee structure before it is sent: dimensions chosen, at least one item, every item named once
 * (case-insensitive) with a positive amount. Amounts are parsed to minor units here, never as floats.
 */
export function validateFeeStructure(raw: RawFeeStructure): FeeStructureValidation {
  const issues: Record<string, FeeIssueCode> = {};
  if (raw.programmeId === '') issues['programmeId'] = 'required';
  if (raw.semesterId === '') issues['semesterId'] = 'required';
  if (raw.category === '') issues['category'] = 'required';
  if (raw.items.length === 0) issues['items'] = 'required';

  const seen = new Set<string>();
  const items: FeeItem[] = [];
  raw.items.forEach((row, index) => {
    const name = row.name.trim();
    const key = name.toLowerCase();
    if (name === '') issues[`items.${index}.name`] = 'required';
    else if (name.length > ITEM_NAME_MAX_LENGTH) issues[`items.${index}.name`] = 'too_long';
    else if (seen.has(key)) issues[`items.${index}.name`] = 'duplicate';
    seen.add(key);

    const text = row.amount.trim();
    const minor = text === '' ? null : parseMoney(text);
    if (text === '') issues[`items.${index}.amount`] = 'required';
    else if (minor === null || minor <= 0) issues[`items.${index}.amount`] = 'invalid';
    else items.push({ name, amountMinor: minor });
  });
  return { items, issues };
}
