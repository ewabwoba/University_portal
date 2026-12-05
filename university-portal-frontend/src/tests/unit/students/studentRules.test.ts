import { describe, expect, it } from 'vitest';
import { normalizePhone, validateAdmission, validateContact, validateStatusReason } from '@/features/students/domain/value-objects/studentRules';
import { validAdmission } from './studentFixtures';

describe('normalizePhone', () => {
  it('removes spaces, dashes and brackets', () => {
    expect(normalizePhone('+254 712-345 678')).toBe('+254712345678');
    expect(normalizePhone('(0712) 345678')).toBe('0712345678');
  });
});

describe('validateContact', () => {
  it('accepts a valid email with no phone', () => {
    expect(validateContact({ email: 'a@b.co', phone: '' })).toEqual({});
  });
  it('flags a bad email, a missing email and a malformed phone', () => {
    expect(validateContact({ email: 'bad', phone: '' })).toEqual({ email: 'invalid' });
    expect(validateContact({ email: ' ', phone: '' })).toEqual({ email: 'required' });
    expect(validateContact({ email: 'a@b.co', phone: '12ab' })).toEqual({ phone: 'invalid' });
  });
});

describe('validateAdmission', () => {
  it('passes a complete admission', () => {
    expect(validateAdmission(validAdmission)).toEqual({});
  });
  it('requires every mandatory field', () => {
    const empty = { ...validAdmission, firstName: '', lastName: ' ', email: '', programmeId: '', campusId: '', category: '', admissionDate: '' };
    expect(validateAdmission(empty)).toEqual({
      firstName: 'required', lastName: 'required', email: 'required', programmeId: 'required',
      campusId: 'required', category: 'required', admissionDate: 'required',
    });
  });
  it('rejects an unknown category, an impossible date, an over-long name and a malformed identity number', () => {
    const issues = validateAdmission({
      ...validAdmission, category: 'VIP', admissionDate: '2026-02-30', firstName: 'x'.repeat(101), identityNumber: 'ab',
    });
    expect(issues).toEqual({ category: 'invalid', admissionDate: 'invalid', firstName: 'too_long', identityNumber: 'invalid' });
  });
  it('treats the identity number as optional', () => {
    expect(validateAdmission({ ...validAdmission, identityNumber: '' })).toEqual({});
  });
});

describe('validateStatusReason', () => {
  it('requires a reason and caps its length', () => {
    expect(validateStatusReason('  ')).toBe('required');
    expect(validateStatusReason('x'.repeat(501))).toBe('too_long');
    expect(validateStatusReason('Medical deferment approved')).toBeNull();
  });
});
