import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import type { Policy } from '../../domain/entities/Policy';
import type { PolicyRepository } from '../../domain/repositories/PolicyRepository';
import { isCalendarDate, validatePolicyParameters } from '../../domain/value-objects/policyRules';
import type { PolicyTypeKey } from '../../domain/value-objects/policyTypes';

export interface DraftPolicyInput {
  readonly type: PolicyTypeKey;
  readonly effectiveFrom: string;
  /** Form text keyed by field; parsed and validated here. */
  readonly rawParameters: Readonly<Record<string, string>>;
  readonly note?: string;
}

/**
 * Validates the effective date and every parameter, then submits a draft. Field errors carry rule codes
 * (required | invalid | out_of_range) under `parameters.<key>`, which the form translates to text.
 */
export function createDraftPolicyUseCase(repo: PolicyRepository): UseCase<DraftPolicyInput, Policy> {
  return {
    async execute({ type, effectiveFrom, rawParameters, note }) {
      const { values, issues } = validatePolicyParameters(type, rawParameters);
      const errors: FieldError[] = Object.entries(issues).map(([key, code]) => ({ field: `parameters.${key}`, messages: [code] }));
      if (!isCalendarDate(effectiveFrom)) errors.push({ field: 'effectiveFrom', messages: ['invalid'] });
      if (errors.length > 0) {
        throw new AppError({ kind: 'validation', message: 'Invalid policy.', fieldErrors: errors });
      }
      const trimmedNote = note?.trim();
      return repo.draft({ type, effectiveFrom, parameters: values, ...(trimmedNote ? { note: trimmedNote } : {}) });
    },
  };
}
