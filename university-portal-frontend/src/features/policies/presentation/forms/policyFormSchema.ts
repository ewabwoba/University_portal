import { z } from 'zod';
import { POLICY_NOTE_MAX_LENGTH, isCalendarDate, validatePolicyParameters } from '../../domain/value-objects/policyRules';
import { isPolicyTypeKey } from '../../domain/value-objects/policyTypes';
import { policyContent } from '../content/policyContent';

const { validation } = policyContent;

/**
 * Parameters are validated by the domain rules (one source of truth); this schema only maps each
 * rule code to its message. Issues land on `parameters.<key>` so each input shows its own error.
 */
export const policyFormSchema = z
  .object({
    type: z.string(),
    effectiveFrom: z.string(),
    note: z.string().trim().max(POLICY_NOTE_MAX_LENGTH, validation.noteTooLong),
    parameters: z.record(z.string(), z.string()),
  })
  .superRefine((values, ctx) => {
    if (!isPolicyTypeKey(values.type)) {
      ctx.addIssue({ code: 'custom', path: ['type'], message: validation.typeRequired });
      return;
    }
    if (!isCalendarDate(values.effectiveFrom)) {
      ctx.addIssue({ code: 'custom', path: ['effectiveFrom'], message: validation.effectiveFromInvalid });
    }
    const { issues } = validatePolicyParameters(values.type, values.parameters);
    for (const [key, code] of Object.entries(issues)) {
      ctx.addIssue({ code: 'custom', path: ['parameters', key], message: validation.issue[code] });
    }
  });

export type PolicyFormValues = z.infer<typeof policyFormSchema>;
