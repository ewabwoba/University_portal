import { describe, expect, it, vi } from 'vitest';
import { createCreateCampusUseCase } from '@/features/academic-structure/campuses/application/use-cases/createCampus';
import { createListCampusesUseCase } from '@/features/academic-structure/campuses/application/use-cases/listCampuses';
import { createUpdateCampusUseCase } from '@/features/academic-structure/campuses/application/use-cases/updateCampus';
import type { Campus } from '@/features/academic-structure/campuses/domain/entities/Campus';
import type { CampusRepository } from '@/features/academic-structure/campuses/domain/repositories/CampusRepository';
import { AppError } from '@/shared/domain/errors/AppError';

const campus: Campus = { id: '1', code: 'MAIN', name: 'Main', location: null, isActive: true };

function fakeRepo(): CampusRepository {
  return {
    list: vi.fn(async () => ({ items: [campus], page: 1, limit: 10, total: 1, totalPages: 1 })),
    create: vi.fn(async () => campus),
    update: vi.fn(async () => campus),
  };
}

describe('createCampus', () => {
  it('normalises the code and omits an empty location', async () => {
    const repo = fakeRepo();
    await createCreateCampusUseCase(repo).execute({ code: ' main-2 ', name: ' Main ', location: '  ' });
    expect(repo.create).toHaveBeenCalledWith({ code: 'MAIN-2', name: 'Main' });
  });

  it('rejects an invalid code locally without calling the API', async () => {
    const repo = fakeRepo();
    await expect(createCreateCampusUseCase(repo).execute({ code: '-x', name: 'n' })).rejects.toBeInstanceOf(AppError);
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('listCampuses', () => {
  it('drops a blank search term and keeps other filters', async () => {
    const repo = fakeRepo();
    await createListCampusesUseCase(repo).execute({ page: 2, search: '   ', isActive: true });
    expect(repo.list).toHaveBeenCalledWith({ page: 2, isActive: true });
  });
  it('trims a real search term', async () => {
    const repo = fakeRepo();
    await createListCampusesUseCase(repo).execute({ search: ' nai ' });
    expect(repo.list).toHaveBeenCalledWith({ search: 'nai' });
  });
});

describe('updateCampus', () => {
  it('sends only provided changes, including isActive=false', async () => {
    const repo = fakeRepo();
    await createUpdateCampusUseCase(repo).execute({ id: '1', changes: { isActive: false, location: '' } });
    expect(repo.update).toHaveBeenCalledWith('1', { isActive: false });
  });
});
