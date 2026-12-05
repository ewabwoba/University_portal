import { describe, expect, it } from 'vitest';
import {
  createAssignRolesUseCase,
  createChangeUserStatusUseCase,
  createCreateUserUseCase,
  createListUsersUseCase,
} from '@/features/identity/application/use-cases/manageUsers';
import { canChangeStatusOf, removesOwnSuperAdmin, rolesChanged } from '@/features/identity/domain/value-objects/userRules';
import { toManagedUser } from '@/features/identity/infrastructure/mappers/managedUserMapper';
import { AppError } from '@/shared/domain/errors/AppError';
import { adminUser, fakeUserRepo, lecturer } from './userFixtures';

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('userRules', () => {
  it('blocks changing your own status but not anyone else', () => {
    expect(canChangeStatusOf(adminUser, 'admin')).toBe(false);
    expect(canChangeStatusOf(lecturer, 'admin')).toBe(true);
  });
  it('detects removal of your own super admin role only', () => {
    expect(removesOwnSuperAdmin(adminUser, 'admin', ['REGISTRAR'])).toBe(true);
    expect(removesOwnSuperAdmin(adminUser, 'admin', ['SUPER_ADMIN'])).toBe(false);
    expect(removesOwnSuperAdmin(adminUser, 'someone-else', ['REGISTRAR'])).toBe(false);
    expect(removesOwnSuperAdmin(lecturer, 'lec', ['STUDENT'])).toBe(false);
  });
  it('compares role sets ignoring order', () => {
    expect(rolesChanged(['A', 'B'], ['B', 'A'])).toBe(false);
    expect(rolesChanged(['A'], ['A', 'B'])).toBe(true);
    expect(rolesChanged(['A', 'B'], ['A', 'C'])).toBe(true);
  });
});

describe('listUsers', () => {
  it('trims search and drops blank filters', async () => {
    const repo = fakeUserRepo();
    await createListUsersUseCase(repo).execute({ page: 1, search: '  ada ', role: '' });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, search: 'ada' });
  });
});

describe('createUser', () => {
  it('normalises email and name and removes duplicate roles', async () => {
    const repo = fakeUserRepo();
    await createCreateUserUseCase(repo).execute({ email: '  Leo@Uni.AC.ke ', fullName: ' Leo  ', roles: ['LECTURER', 'LECTURER', 'HOD'] });
    expect(repo.create).toHaveBeenCalledWith({ email: 'leo@uni.ac.ke', fullName: 'Leo', roles: ['LECTURER', 'HOD'] });
  });
  it('reports each invalid field with a rule code and never calls the API', async () => {
    const repo = fakeUserRepo();
    const error = await thrown(createCreateUserUseCase(repo).execute({ email: 'nope', fullName: ' ', roles: [] }));
    expect(error.fieldErrors).toEqual([
      { field: 'email', messages: ['invalid'] },
      { field: 'fullName', messages: ['required'] },
      { field: 'roles', messages: ['required'] },
    ]);
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('assignRoles', () => {
  it('requires at least one role', async () => {
    const repo = fakeUserRepo();
    const error = await thrown(createAssignRolesUseCase(repo).execute({ user: lecturer, actorId: 'admin', roles: [] }));
    expect(error.fieldErrors[0]?.field).toBe('roles');
    expect(repo.assignRoles).not.toHaveBeenCalled();
  });
  it('blocks removing your own super admin role', async () => {
    const repo = fakeUserRepo();
    const error = await thrown(createAssignRolesUseCase(repo).execute({ user: adminUser, actorId: 'admin', roles: ['REGISTRAR'] }));
    expect(error).toMatchObject({ kind: 'forbidden', code: 'SELF_DEMOTE' });
    expect(repo.assignRoles).not.toHaveBeenCalled();
  });
  it('lets an admin change someone else', async () => {
    const repo = fakeUserRepo();
    await createAssignRolesUseCase(repo).execute({ user: lecturer, actorId: 'admin', roles: ['LECTURER', 'HOD'] });
    expect(repo.assignRoles).toHaveBeenCalledWith('lec', ['LECTURER', 'HOD']);
  });
});

describe('changeUserStatus', () => {
  it('blocks suspending yourself', async () => {
    const repo = fakeUserRepo();
    const error = await thrown(createChangeUserStatusUseCase(repo).execute({ user: adminUser, actorId: 'admin', status: 'SUSPENDED' }));
    expect(error.code).toBe('SELF_SUSPEND');
    expect(repo.changeStatus).not.toHaveBeenCalled();
  });
  it('suspends another user', async () => {
    const repo = fakeUserRepo();
    await createChangeUserStatusUseCase(repo).execute({ user: lecturer, actorId: 'admin', status: 'SUSPENDED' });
    expect(repo.changeStatus).toHaveBeenCalledWith('lec', 'SUSPENDED');
  });
});

describe('toManagedUser', () => {
  it('defaults a missing name to null and fails loudly on an unknown status', () => {
    expect(toManagedUser({ id: '1', email: 'a@b.co', roles: [], status: 'ACTIVE' }).fullName).toBeNull();
    expect(() => toManagedUser({ id: '1', email: 'a@b.co', roles: [], status: 'LOCKED' })).toThrow(AppError);
  });
});
