import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import { isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyRepository, NewFaculty } from '../../domain/repositories/FacultyRepository';

/** Normalises the code and rejects invalid codes or a missing campus before any request. */
export function createCreateFacultyUseCase(repo: FacultyRepository): UseCase<NewFaculty, Faculty> {
  return {
    async execute(input) {
      const code = normalizeCatalogCode(input.code);
      if (!input.campusId) {
        throw new AppError({ kind: 'validation', message: 'Campus is required.', fieldErrors: [{ field: 'campusId', messages: ['Campus is required.'] }] });
      }
      if (!isValidCatalogCode(code)) {
        throw new AppError({ kind: 'validation', message: 'Invalid faculty code.', fieldErrors: [{ field: 'code', messages: ['Invalid faculty code.'] }] });
      }
      return repo.create({ campusId: input.campusId, code, name: input.name.trim() });
    },
  };
}
