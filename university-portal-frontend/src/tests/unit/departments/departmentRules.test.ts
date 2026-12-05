import { describe, expect, it, vi } from 'vitest';
import { createCreateDepartmentUseCase } from '@/features/academic-structure/departments/application/use-cases/createDepartment';
import { createListDepartmentsUseCase } from '@/features/academic-structure/departments/application/use-cases/listDepartments';
import { createUpdateDepartmentUseCase } from '@/features/academic-structure/departments/application/use-cases/updateDepartment';
import type { Department } from '@/features/academic-structure/departments/domain/entities/Department';
import type { DepartmentRepository } from '@/features/academic-structure/departments/domain/repositories/DepartmentRepository';
import { createDepartmentsApi } from '@/features/academic-structure/departments/infrastructure/api/departmentsApi';
import { createDepartmentFormSchema, editDepartmentFormSchema } from '@/features/academic-structure/departments/presentation/forms/departmentFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';

const dept: Department = { id: 'd1', facultyId: 'f1', code: 'CS', name: 'Computer Science', isActive: true };

function fakeRepo(): DepartmentRepository {
  return {
    get: vi.fn(async () => dept),
    list: vi.fn(async () => ({ items: [dept], page: 1, limit: 10, total: 1, totalPages: 1 })),
    create: vi.fn(async () => dept),
    update: vi.fn(async () => dept),
  };
}

describe('departments', () => {
  it('normalises the code and trims the name on create', async () => {
    const repo = fakeRepo();
    await createCreateDepartmentUseCase(repo).execute({ facultyId: 'f1', code: ' cs ', name: ' Computer Science ' });
    expect(repo.create).toHaveBeenCalledWith({ facultyId: 'f1', code: 'CS', name: 'Computer Science' });
  });

  it('rejects a missing faculty or bad code before any request', async () => {
    const repo = fakeRepo();
    const useCase = createCreateDepartmentUseCase(repo);
    await expect(useCase.execute({ facultyId: '', code: 'CS', name: 'n' })).rejects.toBeInstanceOf(AppError);
    await expect(useCase.execute({ facultyId: 'f1', code: '-', name: 'n' })).rejects.toBeInstanceOf(AppError);
    expect(repo.create).not.toHaveBeenCalled();
  });

  it('keeps a faculty filter and drops blanks on list', async () => {
    const repo = fakeRepo();
    await createListDepartmentsUseCase(repo).execute({ search: ' ', facultyId: 'f1', isActive: true });
    expect(repo.list).toHaveBeenCalledWith({ facultyId: 'f1', isActive: true });
  });

  it('only sends name and isActive on update', async () => {
    const repo = fakeRepo();
    await createUpdateDepartmentUseCase(repo).execute({ id: 'd1', changes: { name: ' X ', isActive: false } });
    expect(repo.update).toHaveBeenCalledWith('d1', { name: 'X', isActive: false });
  });

  it('calls the right endpoints', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createDepartmentsApi(http);
    await api.list({ facultyId: 'f1' });
    await api.get('d1');
    await api.create({ facultyId: 'f1', code: 'CS', name: 'n' });
    await api.update('d1', { isActive: false });
    expect(http.get).toHaveBeenCalledWith('/departments', { query: { facultyId: 'f1' } });
    expect(http.get).toHaveBeenCalledWith('/departments/d1');
    expect(http.post).toHaveBeenCalledWith('/departments', { facultyId: 'f1', code: 'CS', name: 'n' }, { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/departments/d1', { isActive: false });
  });

  it('requires a faculty on create only', () => {
    expect(createDepartmentFormSchema.safeParse({ facultyId: '', code: 'CS', name: 'n' }).success).toBe(false);
    expect(editDepartmentFormSchema.safeParse({ facultyId: '', code: 'CS', name: 'n' }).success).toBe(true);
  });
});
