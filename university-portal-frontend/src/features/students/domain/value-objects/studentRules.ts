import { isCalendarDate } from '@/shared/domain/value-objects/calendarDate';
import { isValidEmail } from '@/shared/domain/value-objects/email';
import { ADMISSION_CATEGORIES } from '../entities/Student';

export type StudentIssueCode = 'required' | 'invalid' | 'too_long';
export type StudentIssues = Readonly<Record<string, StudentIssueCode>>;

export const NAME_MAX_LENGTH = 100;
export const STATUS_REASON_MAX_LENGTH = 500;

const PHONE_PATTERN = /^\+?\d{9,15}$/;
const IDENTITY_PATTERN = /^[A-Za-z0-9-]{5,20}$/;

/** Strips spaces, dashes and brackets so "+254 712-345 678" and "0712345678" compare and store consistently. */
export const normalizePhone = (value: string): string => value.replace(/[\s\-()]/g, '');

export interface RawAdmission {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone: string;
  readonly identityNumber: string;
  readonly programmeId: string;
  readonly campusId: string;
  readonly category: string;
  readonly admissionDate: string;
}

function checkName(value: string): StudentIssueCode | null {
  const text = value.trim();
  if (text === '') return 'required';
  return text.length > NAME_MAX_LENGTH ? 'too_long' : null;
}

function checkEmail(value: string): StudentIssueCode | null {
  const text = value.trim();
  if (text === '') return 'required';
  return isValidEmail(text) ? null : 'invalid';
}

const checkOptionalPhone = (value: string): StudentIssueCode | null =>
  value.trim() === '' || PHONE_PATTERN.test(normalizePhone(value)) ? null : 'invalid';

/** Contact fields shared by admission and the contact-edit form. */
export function validateContact(raw: Pick<RawAdmission, 'email' | 'phone'>): StudentIssues {
  const issues: Record<string, StudentIssueCode> = {};
  const email = checkEmail(raw.email);
  if (email) issues['email'] = email;
  const phone = checkOptionalPhone(raw.phone);
  if (phone) issues['phone'] = phone;
  return issues;
}

/** Every rule for admitting a student; returns one issue code per failing field. */
export function validateAdmission(raw: RawAdmission): StudentIssues {
  const issues: Record<string, StudentIssueCode> = { ...validateContact(raw) };
  const first = checkName(raw.firstName);
  if (first) issues['firstName'] = first;
  const last = checkName(raw.lastName);
  if (last) issues['lastName'] = last;
  if (raw.programmeId === '') issues['programmeId'] = 'required';
  if (raw.campusId === '') issues['campusId'] = 'required';
  if (raw.category === '') issues['category'] = 'required';
  else if (!(ADMISSION_CATEGORIES as readonly string[]).includes(raw.category)) issues['category'] = 'invalid';
  if (raw.admissionDate === '') issues['admissionDate'] = 'required';
  else if (!isCalendarDate(raw.admissionDate)) issues['admissionDate'] = 'invalid';
  const identity = raw.identityNumber.trim();
  if (identity !== '' && !IDENTITY_PATTERN.test(identity)) issues['identityNumber'] = 'invalid';
  return issues;
}

/** A status change needs a recorded reason (audited, FR-27). */
export function validateStatusReason(reason: string): StudentIssueCode | null {
  const text = reason.trim();
  if (text === '') return 'required';
  return text.length > STATUS_REASON_MAX_LENGTH ? 'too_long' : null;
}
