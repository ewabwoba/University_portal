import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { Policy } from '../../domain/entities/Policy';
import { isFieldVisible } from '../../domain/value-objects/policyRules';
import { POLICY_DEFINITIONS, isPolicyTypeKey, type PolicyFieldDef, type PolicyTypeKey } from '../../domain/value-objects/policyTypes';
import { policyContent } from './policyContent';

export interface PolicyRow {
  readonly key: string;
  readonly label: string;
  readonly value: string;
}

export const policyTypeLabel = (type: string): string =>
  isPolicyTypeKey(type) ? policyContent.types[type].label : policyContent.unknownType(type);

export const fieldLabel = (type: PolicyTypeKey, key: string): string =>
  (policyContent.fields[type] as Readonly<Record<string, { label: string }>>)[key]?.label ?? key;

export const fieldHint = (type: PolicyTypeKey, key: string): string | undefined =>
  (policyContent.fields[type] as Readonly<Record<string, { hint?: string }>>)[key]?.hint;

export const optionLabel = (value: string): string => policyContent.options[value] ?? value;

function formatValue(field: PolicyFieldDef, value: string | number | boolean | undefined): string {
  if (value === undefined) return '';
  if (field.kind === 'boolean') return value === true ? policyContent.boolean.yes : policyContent.boolean.no;
  if (field.kind === 'money') return formatMoney(Number(value));
  if (field.kind === 'percentage') return `${value}%`;
  if (field.kind === 'enum') return optionLabel(String(value));
  return String(value);
}

/** Labelled, formatted rule values for display. Unknown policy types fall back to raw key/value pairs. */
export function describePolicyParameters(policy: Policy): readonly PolicyRow[] {
  if (!isPolicyTypeKey(policy.type)) {
    return Object.entries(policy.parameters).map(([key, value]) => ({ key, label: key, value: String(value) }));
  }
  const type = policy.type;
  const raw = Object.fromEntries(Object.entries(policy.parameters).map(([key, value]) => [key, String(value)]));
  return POLICY_DEFINITIONS[type].fields
    .filter((field) => isFieldVisible(field, raw))
    .map((field) => ({ key: field.key, label: fieldLabel(type, field.key), value: formatValue(field, policy.parameters[field.key]) }));
}
