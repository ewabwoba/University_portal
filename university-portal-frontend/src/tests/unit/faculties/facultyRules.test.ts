import { describe, expect, it, vi } from 'vitest';
import { createCreateFacultyUseCase } from '@/features/academic-structure/faculties/application/use-cases/createFaculty';
import { createListFacultiesUseCase } from '@/features/academic-structure/faculties/application/use-cases/listFaculties';
import { createUpdateFacultyUseCase } from '@/features/academic-structure/faculties/application/use-cases/updateFaculty';
import type { Faculty } from '@/features/academic-structure/faculties/domain/entities/Faculty';
import type { FacultyRepository } from '@/features/academic-structure/faculties/domain/repositories/FacultyRepository';
import { createFacultiesApi } from '@/features/academic-structure/faculties/infrastructure/api/facultiesApi';
import { createFacultyFormSchema, editFacultyFormSchema } from '@/features/academic-structure/faculties/presentation/forms/facultyFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';

const faculty: Faculty = { id: 'f1', campusId: 'c1', code: 'SCI', name: 'Science', isActive: true };

function fakeRepo(): FacultyRepository {
  return {
    get: vi.fn(async () => faculty),
    list: vi.fn(async () => ({ items: [faculty], page: 1, limit: 10, total: 1, totalPages: 1 })),
    create: vi.fn(async () => faculty),
    update: vi.fn(async () => faculty),
  };
}

describe('createFaculty', () => {
  it('normalises the code and trims the name', async () => {
    const repo = fakeRepo();
    await createCreateFacultyUseCase(repo).execute({ campusId: 'c1', code: ' sci ', name: ' Science ' });
    expect(repo.create).toHaveBeenCalledWith({ campusId: 'c1', code: 'SCI', name: 'Science' });
  });
  it('rejects a missing campus or bad code without calling the API', async () => {
    const repo = fakeRepo();
    const useCase = createCreateFacultyUseCase(repo);
    await expect(useCase.execute({ campusId: '', code: 'SCI', name: 'n' })).rejects.toBeInstanceOf(AppError);
    await expect(useCase.execute({ campusId: 'c1', code: '-', name: 'n' })).rejects.toBeInstanceOf(AppError);
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('listFaculties', () => {
  it('drops blank search and campus filters but keeps the rest', async () => {
    const repo = fakeRepo();
    await createListFacultiesUseCase(repo).execute({ page: 1, search: ' ', campusId: '', isActive: false });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, isActive: false });
  });
  it('passes a campus filter through', async () => {
    const repo = fakeRepo();
    await createListFacultiesUseCase(repo).execute({ campusId: 'c1' });
    expect(repo.list).toHaveBeenCalledWith({ campusId: 'c1' });
  });
});

describe('updateFaculty', () => {
  it('never sends campus or code, only name and isActive', async () => {
    const repo = fakeRepo();
    await createUpdateFacultyUseCase(repo).execute({ id: 'f1', changes: { name: ' New ', isActive: false } });
    expect(repo.update).toHaveBeenCalledWith('f1', { name: 'New', isActive: false });
  });
});

describe('facultiesApi', () => {
  it('uses the right paths, query and idempotency', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createFacultiesApi(http);
    await api.list({ campusId: 'c1', page: 2 });
    await api.create({ campusId: 'c1', code: 'SCI', name: 'Science' });
    await api.update('f1', { isActive: false });
    expect(http.get).toHaveBeenCalledWith('/faculties', { query: { campusId: 'c1', page: 2 } });
    expect(http.post).toHaveBeenCalledWith('/faculties', { campusId: 'c1', code: 'SCI', name: 'Science' }, { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/faculties/f1', { isActive: false });
  });
});

describe('faculty form schemas', () => {
  it('requires a campus on create but not on edit', () => {
    expect(createFacultyFormSchema.safeParse({ campusId: '', code: 'SCI', name: 'Science' }).success).toBe(false);
    expect(editFacultyFormSchema.safeParse({ campusId: '', code: 'SCI', name: 'Science' }).success).toBe(true);
  });
});
