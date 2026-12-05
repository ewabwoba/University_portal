import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import { ADMISSION_CATEGORIES, type AdmissionCategory, type Student, type StudentStatus } from '../../domain/entities/Student';
import type { NewStudent, StudentFilters, StudentRepository } from '../../domain/repositories/StudentRepository';
import { normalizePhone, validateAdmission, validateContact, validateStatusReason, type RawAdmission, type StudentIssues } from '../../domain/value-objects/studentRules';

export const SAME_STATUS_CODE = 'STUDENT_STATUS_UNCHANGED';

export interface UpdateContactInput {
  readonly student: Student;
  readonly email: string;
  readonly phone: string;
}

export interface ChangeStatusInput {
  readonly student: Student;
  readonly status: StudentStatus;
  readonly reason: string;
}

const toFieldErrors = (issues: StudentIssues): FieldError[] =>
  Object.entries(issues).map(([field, code]) => ({ field, messages: [code] }));

function failValidation(issues: StudentIssues): never {
  throw new AppError({ kind: 'validation', message: 'Invalid student details.', fieldErrors: toFieldErrors(issues) });
}

export function createListStudentsUseCase(repo: StudentRepository): UseCase<StudentFilters, Paginated<Student>> {
  return {
    execute: ({ page, limit, search, programmeId, status, category }) => {
      const term = search?.trim();
      return repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(term ? { search: term } : {}),
        ...(programmeId ? { programmeId } : {}),
        ...(status ? { status } : {}),
        ...(category ? { category } : {}),
      });
    },
  };
}

/** Validates, normalises and admits a student. The registration number is assigned by the backend (BR-01). */
export function createAdmitStudentUseCase(repo: StudentRepository): UseCase<RawAdmission, Student> {
  return {
    async execute(raw) {
      const issues = validateAdmission(raw);
      if (Object.keys(issues).length > 0) failValidation(issues);
      const phone = normalizePhone(raw.phone);
      const identityNumber = raw.identityNumber.trim();
      const input: NewStudent = {
        firstName: raw.firstName.trim(),
        lastName: raw.lastName.trim(),
        email: raw.email.trim().toLowerCase(),
        programmeId: raw.programmeId,
        campusId: raw.campusId,
        category: ADMISSION_CATEGORIES.find((c): c is AdmissionCategory => c === raw.category) ?? 'OTHER',
        admissionDate: raw.admissionDate,
        ...(phone ? { phone } : {}),
        ...(identityNumber ? { identityNumber } : {}),
      };
      return repo.admit(input);
    },
  };
}

export function createUpdateStudentContactUseCase(repo: StudentRepository): UseCase<UpdateContactInput, Student> {
  return {
    async execute({ student, email, phone }) {
      const issues = validateContact({ email, phone });
      if (Object.keys(issues).length > 0) failValidation(issues);
      const cleanPhone = normalizePhone(phone);
      return repo.updateContact(student.id, { email: email.trim().toLowerCase(), phone: cleanPhone === '' ? null : cleanPhone });
    },
  };
}

/**
 * Changes a student's status with a mandatory reason. Which transitions are allowed (deferment, progression,
 * reinstatement) is institutional policy still to be confirmed (BRD 13), so the backend enforces it.
 */
export function createChangeStudentStatusUseCase(repo: StudentRepository): UseCase<ChangeStatusInput, Student> {
  return {
    async execute({ student, status, reason }) {
      if (student.status === status) {
        throw new AppError({ kind: 'conflict', message: 'Status is unchanged.', code: SAME_STATUS_CODE });
      }
      const code = validateStatusReason(reason);
      if (code) failValidation({ reason: code });
      return repo.changeStatus(student.id, status, reason.trim());
    },
  };
}
