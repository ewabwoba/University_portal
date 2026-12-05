import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import { isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import type { Department } from '../../domain/entities/Department';
import type { DepartmentRepository, NewDepartment } from '../../domain/repositories/DepartmentRepository';

/** Normalises the code and rejects invalid codes or a missing faculty before any request. */
export function createCreateDepartmentUseCase(repo: DepartmentRepository): UseCase<NewDepartment, Department> {
  return {
    async execute(input) {
      const code = normalizeCatalogCode(input.code);
      if (!input.facultyId) {
        throw new AppError({ kind: 'validation', message: 'Department is required.', fieldErrors: [{ field: 'facultyId', messages: ['Department is required.'] }] });
      }
      if (!isValidCatalogCode(code)) {
        throw new AppError({ kind: 'validation', message: 'Invalid department code.', fieldErrors: [{ field: 'code', messages: ['Invalid department code.'] }] });
      }
      return repo.create({ facultyId: input.facultyId, code, name: input.name.trim() });
    },
  };
}
