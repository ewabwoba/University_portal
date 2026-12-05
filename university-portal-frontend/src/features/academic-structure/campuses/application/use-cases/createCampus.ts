import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Campus } from '../../domain/entities/Campus';
import type { CampusRepository, NewCampus } from '../../domain/repositories/CampusRepository';
import { isValidCampusCode, normalizeCampusCode } from '../../domain/value-objects/campusCode';

/** Normalises the code, rejects invalid codes before any request, and omits an empty location. */
export function createCreateCampusUseCase(repo: CampusRepository): UseCase<NewCampus, Campus> {
  return {
    async execute(input) {
      const code = normalizeCampusCode(input.code);
      if (!isValidCampusCode(code)) {
        throw new AppError({
          kind: 'validation',
          message: 'Invalid campus code.',
          fieldErrors: [{ field: 'code', messages: ['Invalid campus code.'] }],
        });
      }
      const location = input.location?.trim();
      return repo.create({ code, name: input.name.trim(), ...(location ? { location } : {}) });
    },
  };
}
