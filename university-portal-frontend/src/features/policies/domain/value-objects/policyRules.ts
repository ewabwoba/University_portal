import { isCalendarDate } from '@/shared/domain/value-objects/calendarDate';
import { parseMoney } from '@/shared/domain/value-objects/money';
import type { Policy, PolicyParameters } from '../entities/Policy';
import { POLICY_DEFINITIONS, type PolicyFieldDef, type PolicyTypeKey } from './policyTypes';

export type PolicyIssueCode = 'required' | 'invalid' | 'out_of_range';

export interface ParameterValidation {
  /** Parsed values for every visible field; complete only when `issues` is empty. */
  readonly values: PolicyParameters;
  readonly issues: Readonly<Record<string, PolicyIssueCode>>;
}

type RawParameters = Readonly<Record<string, string>>;

export const POLICY_NOTE_MAX_LENGTH = 500;

export { isCalendarDate };

const PERCENT_PATTERN = /^\d{1,3}$/;
const INTEGER_PATTERN = /^\d+$/;
const MIN_PERCENT = 1;
const MAX_PERCENT = 100;

/** True when the field applies given the other raw values. */
export const isFieldVisible = (field: PolicyFieldDef, raw: RawParameters): boolean =>
  !field.visibleWhen || raw[field.visibleWhen.field] === field.visibleWhen.equals;

/** Starting form values: flags default to "false" (the safe choice), everything else is blank so a decision is forced. */
export function defaultRawParameters(type: PolicyTypeKey): Record<string, string> {
  return Object.fromEntries(
    POLICY_DEFINITIONS[type].fields.map((field) => [field.key, field.kind === 'boolean' ? 'false' : '']),
  );
}

type Parsed = { readonly ok: true; readonly value: string | number | boolean } | { readonly ok: false; readonly code: PolicyIssueCode };
const fail = (code: PolicyIssueCode): Parsed => ({ ok: false, code });
const pass = (value: string | number | boolean): Parsed => ({ ok: true, value });

function parseField(field: PolicyFieldDef, text: string): Parsed {
  if (text === '') return fail('required');
  switch (field.kind) {
    case 'boolean':
      return text === 'true' || text === 'false' ? pass(text === 'true') : fail('invalid');
    case 'enum':
      return field.options?.includes(text) ? pass(text) : fail('invalid');
    case 'percentage': {
      if (!PERCENT_PATTERN.test(text)) return fail('invalid');
      const value = Number(text);
      return value >= MIN_PERCENT && value <= MAX_PERCENT ? pass(value) : fail('out_of_range');
    }
    case 'integer': {
      if (!INTEGER_PATTERN.test(text)) return fail('invalid');
      const value = Number(text);
      return value >= (field.min ?? 0) && value <= (field.max ?? Number.MAX_SAFE_INTEGER) ? pass(value) : fail('out_of_range');
    }
    case 'money': {
      const minor = parseMoney(text);
      if (minor === null) return fail('invalid');
      return minor > 0 ? pass(minor) : fail('out_of_range');
    }
  }
}

/** Validates raw form text against the policy type's declared fields. Hidden fields are ignored. */
export function validatePolicyParameters(type: PolicyTypeKey, raw: RawParameters): ParameterValidation {
  const values: Record<string, string | number | boolean> = {};
  const issues: Record<string, PolicyIssueCode> = {};
  for (const field of POLICY_DEFINITIONS[type].fields) {
    if (!isFieldVisible(field, raw)) continue;
    const parsed = parseField(field, (raw[field.key] ?? '').trim());
    if (parsed.ok) values[field.key] = parsed.value;
    else issues[field.key] = parsed.code;
  }
  return { values, issues };
}

/**
 * Separation of duties: only a pending draft can be decided, and never by the person who drafted it
 * (mirrors BR-13 for amendments; the backend enforces the same rule).
 */
export const canApprovePolicy = (policy: Policy, userId: string): boolean =>
  policy.status === 'DRAFT' && policy.createdById !== userId;

/** A pending draft can be rejected (or withdrawn) by any holder of the approve permission. */
export const canRejectPolicy = (policy: Policy): boolean => policy.status === 'DRAFT';
