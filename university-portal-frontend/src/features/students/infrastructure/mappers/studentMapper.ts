import { AppError } from '@/shared/domain/errors/AppError';
import {
  ADMISSION_CATEGORIES,
  STUDENT_STATUSES,
  type AdmissionCategory,
  type Student,
  type StudentStatus,
} from '../../domain/entities/Student';
import type { StudentDto } from '../api/studentsApi';

const isStatus = (value: string): value is StudentStatus => (STUDENT_STATUSES as readonly string[]).includes(value);
const isCategory = (value: string): value is AdmissionCategory => (ADMISSION_CATEGORIES as readonly string[]).includes(value);

/** Fails loudly on an unknown status or category rather than showing a student under a wrong one. */
export function toStudent(dto: StudentDto): Student {
  if (!isStatus(dto.status)) throw new AppError({ kind: 'unknown', message: `Unrecognised student status: ${dto.status}` });
  if (!isCategory(dto.category)) throw new AppError({ kind: 'unknown', message: `Unrecognised admission category: ${dto.category}` });
  return {
    id: dto.id,
    registrationNumber: dto.registrationNumber,
    firstName: dto.firstName,
    lastName: dto.lastName,
    email: dto.email,
    phone: dto.phone ?? null,
    programmeId: dto.programmeId,
    programmeName: dto.programmeName,
    campusId: dto.campusId,
    campusName: dto.campusName,
    category: dto.category,
    status: dto.status,
    admissionDate: dto.admissionDate,
  };
}
