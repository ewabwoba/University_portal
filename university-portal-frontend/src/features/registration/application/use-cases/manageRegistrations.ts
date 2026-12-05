import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Registration, RegistrationCategory, RegistrationOption } from '../../domain/entities/Registration';
import type { RegistrationFilters, RegistrationRepository } from '../../domain/repositories/RegistrationRepository';
import { requiresPreviousAttempt } from '../../domain/value-objects/registrationRules';

export const NOT_ELIGIBLE_CODE = 'REGISTRATION_NOT_ELIGIBLE';
export const MISSING_ATTEMPT_CODE = 'REGISTRATION_MISSING_ATTEMPT';

export function createListMyRegistrationsUseCase(repo: RegistrationRepository): UseCase<void, readonly Registration[]> {
  return { execute: () => repo.listMine() };
}

export function createListRegistrationOptionsUseCase(repo: RegistrationRepository): UseCase<RegistrationCategory, readonly RegistrationOption[]> {
  return { execute: (category) => repo.listOptions(category) };
}

/**
 * Registers the signed-in student for one option. Refuses locally when the option is not eligible, or when a
 * supplementary or retake has no earlier attempt to link to, so an invalid request never leaves the browser.
 * The backend re-checks every rule at submit time (windows and capacity can change).
 */
export function createRegisterForUnitUseCase(repo: RegistrationRepository): UseCase<RegistrationOption, Registration> {
  return {
    async execute(option) {
      if (!option.eligible) {
        throw new AppError({ kind: 'conflict', message: 'This unit is not available to you.', code: NOT_ELIGIBLE_CODE });
      }
      if (requiresPreviousAttempt(option.category) && option.previousAttemptId === null) {
        throw new AppError({ kind: 'conflict', message: 'No earlier attempt to link to.', code: MISSING_ATTEMPT_CODE });
      }
      return repo.register({
        category: option.category,
        offeringId: option.offeringId,
        ...(option.previousAttemptId !== null ? { previousAttemptId: option.previousAttemptId } : {}),
      });
    },
  };
}

export function createListRegistrationsUseCase(repo: RegistrationRepository): UseCase<RegistrationFilters, Paginated<Registration>> {
  return {
    execute: ({ page, limit, search, semesterId, category, status }) => {
      const term = search?.trim();
      return repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(term ? { search: term } : {}),
        ...(semesterId ? { semesterId } : {}),
        ...(category ? { category } : {}),
        ...(status ? { status } : {}),
      });
    },
  };
}
