import { describe, expect, it } from 'vitest';
import {
  createAdmitStudentUseCase,
  createChangeStudentStatusUseCase,
  createListStudentsUseCase,
  createUpdateStudentContactUseCase,
} from '@/features/students/application/use-cases/manageStudents';
import { toStudent } from '@/features/students/infrastructure/mappers/studentMapper';
import type { StudentDto } from '@/features/students/infrastructure/api/studentsApi';
import { AppError } from '@/shared/domain/errors/AppError';
import { fakeStudentRepo, student, validAdmission } from './studentFixtures';

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('listStudents', () => {
  it('trims search and drops unset filters', async () => {
    const repo = fakeStudentRepo();
    await createListStudentsUseCase(repo).execute({ page: 2, search: ' amina ', status: 'ACTIVE' });
    expect(repo.list).toHaveBeenCalledWith({ page: 2, search: 'amina', status: 'ACTIVE' });
  });
});

describe('admitStudent', () => {
  it('normalises the payload and never sends blank optionals', async () => {
    const repo = fakeStudentRepo();
    await createAdmitStudentUseCase(repo).execute(validAdmission);
    expect(repo.admit).toHaveBeenCalledWith({
      firstName: 'Amina', lastName: 'Otieno', email: 'amina@uni.ac.ke', phone: '+254712345678', identityNumber: '12345678',
      programmeId: 'p1', campusId: 'c1', category: 'SELF_SPONSORED', admissionDate: '2026-09-01',
    });
    await createAdmitStudentUseCase(repo).execute({ ...validAdmission, phone: '', identityNumber: '' });
    expect(repo.admit).toHaveBeenLastCalledWith(expect.not.objectContaining({ phone: expect.anything(), identityNumber: expect.anything() }));
  });
  it('rejects invalid details with rule codes and does not call the API', async () => {
    const repo = fakeStudentRepo();
    const error = await thrown(createAdmitStudentUseCase(repo).execute({ ...validAdmission, email: 'bad', programmeId: '' }));
    expect(error.kind).toBe('validation');
    expect(error.fieldErrors).toEqual(expect.arrayContaining([{ field: 'email', messages: ['invalid'] }, { field: 'programmeId', messages: ['required'] }]));
    expect(repo.admit).not.toHaveBeenCalled();
  });
});

describe('updateStudentContact', () => {
  it('sends null when the phone is cleared', async () => {
    const repo = fakeStudentRepo();
    await createUpdateStudentContactUseCase(repo).execute({ student, email: 'New@Uni.ac.ke', phone: '  ' });
    expect(repo.updateContact).toHaveBeenCalledWith('s1', { email: 'new@uni.ac.ke', phone: null });
  });
  it('validates before sending', async () => {
    const repo = fakeStudentRepo();
    await thrown(createUpdateStudentContactUseCase(repo).execute({ student, email: 'bad', phone: '' }));
    expect(repo.updateContact).not.toHaveBeenCalled();
  });
});

describe('changeStudentStatus', () => {
  it('requires a reason', async () => {
    const repo = fakeStudentRepo();
    const error = await thrown(createChangeStudentStatusUseCase(repo).execute({ student, status: 'DEFERRED', reason: ' ' }));
    expect(error.fieldErrors).toEqual([{ field: 'reason', messages: ['required'] }]);
    expect(repo.changeStatus).not.toHaveBeenCalled();
  });
  it('refuses a no-op change', async () => {
    const repo = fakeStudentRepo();
    const error = await thrown(createChangeStudentStatusUseCase(repo).execute({ student, status: 'ACTIVE', reason: 'x' }));
    expect(error.code).toBe('STUDENT_STATUS_UNCHANGED');
  });
  it('sends the trimmed reason', async () => {
    const repo = fakeStudentRepo();
    await createChangeStudentStatusUseCase(repo).execute({ student, status: 'DEFERRED', reason: ' medical ' });
    expect(repo.changeStatus).toHaveBeenCalledWith('s1', 'DEFERRED', 'medical');
  });
});

describe('toStudent', () => {
  const dto: StudentDto = {
    id: 's1', registrationNumber: 'R1', firstName: 'A', lastName: 'B', email: 'a@b.co', programmeId: 'p', programmeName: 'P',
    campusId: 'c', campusName: 'C', category: 'OTHER', status: 'ACTIVE', admissionDate: '2026-09-01',
  };
  it('defaults a missing phone to null', () => {
    expect(toStudent(dto).phone).toBeNull();
  });
  it('fails loudly on an unknown status or category', () => {
    expect(() => toStudent({ ...dto, status: 'LOST' })).toThrow(AppError);
    expect(() => toStudent({ ...dto, category: 'VIP' })).toThrow(AppError);
  });
});
