import { vi } from 'vitest';
import type { Student } from '@/features/students/domain/entities/Student';
import type { StudentRepository } from '@/features/students/domain/repositories/StudentRepository';
import type { RawAdmission } from '@/features/students/domain/value-objects/studentRules';

export const student: Student = {
  id: 's1', registrationNumber: 'SC211/0001/2026', firstName: 'Amina', lastName: 'Otieno', email: 'amina@uni.ac.ke', phone: null,
  programmeId: 'p1', programmeName: 'BSc Software Engineering', campusId: 'c1', campusName: 'Main Campus',
  category: 'SELF_SPONSORED', status: 'ACTIVE', admissionDate: '2026-09-01',
};

export const validAdmission: RawAdmission = {
  firstName: ' Amina ', lastName: 'Otieno', email: ' Amina@Uni.ac.ke ', phone: '+254 712-345 678', identityNumber: ' 12345678 ',
  programmeId: 'p1', campusId: 'c1', category: 'SELF_SPONSORED', admissionDate: '2026-09-01',
};

export function fakeStudentRepo(): StudentRepository {
  return {
    list: vi.fn(async () => ({ items: [student], page: 1, limit: 20, total: 1, totalPages: 1 })),
    admit: vi.fn(async () => student),
    updateContact: vi.fn(async () => student),
    changeStatus: vi.fn(async () => student),
  };
}
