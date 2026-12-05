import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import { isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import type { Programme } from '../../domain/entities/Programme';
import type { NewProgramme, ProgrammeRepository } from '../../domain/repositories/ProgrammeRepository';
import { isAwardType, isValidDuration, MAX_PROGRAMME_YEARS, MIN_PROGRAMME_YEARS } from '../../domain/value-objects/programmeRules';

const invalid = (field: string, message: string): AppError =>
  new AppError({ kind: 'validation', message, fieldErrors: [{ field, messages: [message] }] });

/** Normalises the code and enforces department, award and duration rules before any request. */
export function createCreateProgrammeUseCase(repo: ProgrammeRepository): UseCase<NewProgramme, Programme> {
  return {
    async execute(input) {
      const code = normalizeCatalogCode(input.code);
      if (!input.departmentId) throw invalid('departmentId', 'Department is required.');
      if (!isValidCatalogCode(code)) throw invalid('code', 'Invalid programme code.');
      if (!isAwardType(input.awardType)) throw invalid('awardType', 'Unknown award type.');
      if (!isValidDuration(input.durationYears)) {
        throw invalid('durationYears', `Duration must be ${MIN_PROGRAMME_YEARS} to ${MAX_PROGRAMME_YEARS} whole years.`);
      }
      return repo.create({ ...input, code, name: input.name.trim() });
    },
  };
}
