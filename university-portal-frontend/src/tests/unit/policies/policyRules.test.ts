import { describe, expect, it } from 'vitest';
import {
  canApprovePolicy,
  canRejectPolicy,
  defaultRawParameters,
  isCalendarDate,
  validatePolicyParameters,
} from '@/features/policies/domain/value-objects/policyRules';
import { POLICY_DEFINITIONS, POLICY_TYPE_KEYS } from '@/features/policies/domain/value-objects/policyTypes';
import { draftPolicy } from './fixtures';

describe('validatePolicyParameters: fee clearance', () => {
  const base = { mode: 'FULL', minimumPercentage: '', minimumAmount: '', separateExamThreshold: 'false', examMinimumPercentage: '' };

  it('accepts full payment and ignores hidden threshold fields', () => {
    const result = validatePolicyParameters('FEE_CLEARANCE', base);
    expect(result.issues).toEqual({});
    expect(result.values).toEqual({ mode: 'FULL', separateExamThreshold: false });
  });
  it('requires a percentage only in percentage mode, and bounds it to 1..100', () => {
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'PERCENTAGE' }).issues).toEqual({ minimumPercentage: 'required' });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'PERCENTAGE', minimumPercentage: '0' }).issues).toEqual({ minimumPercentage: 'out_of_range' });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'PERCENTAGE', minimumPercentage: '101' }).issues).toEqual({ minimumPercentage: 'out_of_range' });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'PERCENTAGE', minimumPercentage: '50.5' }).issues).toEqual({ minimumPercentage: 'invalid' });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'PERCENTAGE', minimumPercentage: '60' }).values).toMatchObject({ minimumPercentage: 60 });
  });
  it('stores a fixed amount in minor units', () => {
    const result = validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'FIXED_AMOUNT', minimumAmount: '25000.50' });
    expect(result.values).toMatchObject({ minimumAmount: 2500050 });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'FIXED_AMOUNT', minimumAmount: '0' }).issues).toEqual({ minimumAmount: 'out_of_range' });
  });
  it('asks for the exam threshold only when a separate one is chosen', () => {
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, separateExamThreshold: 'true' }).issues).toEqual({ examMinimumPercentage: 'required' });
  });
  it('rejects an unknown enum value and a blank mode', () => {
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: 'HALF' }).issues).toEqual({ mode: 'invalid' });
    expect(validatePolicyParameters('FEE_CLEARANCE', { ...base, mode: '' }).issues).toEqual({ mode: 'required' });
  });
});

describe('validatePolicyParameters: integers and flags', () => {
  it('enforces the declared bounds', () => {
    const raw = { maxAttempts: '6', maxQualifyingMark: '39', carryForwardCoursework: 'true', feeRequired: 'false' };
    expect(validatePolicyParameters('SUPPLEMENTARY_ELIGIBILITY', raw).issues).toEqual({ maxAttempts: 'out_of_range' });
    expect(validatePolicyParameters('SUPPLEMENTARY_ELIGIBILITY', { ...raw, maxAttempts: '2' }).issues).toEqual({});
  });
  it('rejects a flag that is neither true nor false', () => {
    const raw = { maxAttempts: '2', maxQualifyingMark: '39', carryForwardCoursework: 'maybe', feeRequired: 'false' };
    expect(validatePolicyParameters('SUPPLEMENTARY_ELIGIBILITY', raw).issues).toEqual({ carryForwardCoursework: 'invalid' });
  });
});

describe('defaultRawParameters', () => {
  it('defaults flags to "false" and leaves every other field blank to force a decision', () => {
    expect(defaultRawParameters('RETAKE')).toEqual({
      maxAttempts: '',
      requiresFullAttendance: 'false',
      requiresCoursework: 'false',
      feeRequired: 'false',
      previousGradeTreatment: '',
    });
  });
  it('covers every field of every declared type', () => {
    for (const type of POLICY_TYPE_KEYS) {
      expect(Object.keys(defaultRawParameters(type))).toEqual(POLICY_DEFINITIONS[type].fields.map((f) => f.key));
    }
  });
});

describe('isCalendarDate', () => {
  it('accepts real dates and rejects impossible or malformed ones', () => {
    expect(isCalendarDate('2028-02-29')).toBe(true);
    expect(isCalendarDate('2027-02-29')).toBe(false);
    expect(isCalendarDate('2027-13-01')).toBe(false);
    expect(isCalendarDate('01/02/2027')).toBe(false);
    expect(isCalendarDate('')).toBe(false);
  });
});

describe('separation of duties', () => {
  it('lets someone other than the drafter approve a pending draft', () => {
    expect(canApprovePolicy(draftPolicy, 'someone-else')).toBe(true);
  });
  it('blocks the drafter from approving their own draft', () => {
    expect(canApprovePolicy(draftPolicy, 'drafter')).toBe(false);
  });
  it('blocks decisions on anything that is not pending', () => {
    for (const status of ['ACTIVE', 'SUPERSEDED', 'REJECTED'] as const) {
      expect(canApprovePolicy({ ...draftPolicy, status }, 'someone-else')).toBe(false);
      expect(canRejectPolicy({ ...draftPolicy, status })).toBe(false);
    }
    expect(canRejectPolicy(draftPolicy)).toBe(true);
  });
});
