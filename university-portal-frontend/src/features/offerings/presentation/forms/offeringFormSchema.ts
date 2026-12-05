import { z } from 'zod';
import type { Offering } from '../../domain/entities/Offering';
import { isValidCapacity, isValidClassGroup, minimumCapacity, normalizeClassGroup } from '../../domain/value-objects/offeringRules';
import { offeringContent } from '../content/offeringContent';

const { validation } = offeringContent;

/** Create validates unit, semester and class group; edit only the capacity (and not below the enrolled count). All values are text. */
export function buildOfferingFormSchema(mode: 'create' | 'edit', offering: Offering | null) {
  return z
    .object({ unitId: z.string(), semesterId: z.string(), classGroup: z.string(), capacity: z.string(), status: z.string() })
    .superRefine((v, ctx) => {
      const capacity = Number(v.capacity);
      if (v.capacity.trim() === '' || !isValidCapacity(capacity)) {
        ctx.addIssue({ code: 'custom', path: ['capacity'], message: validation.capacityInvalid });
      } else if (mode === 'edit' && offering && capacity < minimumCapacity(offering)) {
        ctx.addIssue({ code: 'custom', path: ['capacity'], message: validation.capacityBelow(offering.enrolledCount) });
      }
      if (mode === 'create') {
        if (v.unitId === '') ctx.addIssue({ code: 'custom', path: ['unitId'], message: validation.unitRequired });
        if (v.semesterId === '') ctx.addIssue({ code: 'custom', path: ['semesterId'], message: validation.semesterRequired });
        const group = normalizeClassGroup(v.classGroup);
        if (group !== '' && !isValidClassGroup(group)) ctx.addIssue({ code: 'custom', path: ['classGroup'], message: validation.classGroupInvalid });
      }
    });
}

export type OfferingFormValues = z.infer<ReturnType<typeof buildOfferingFormSchema>>;
export const OFFERING_FORM_FIELDS = ['unitId', 'semesterId', 'classGroup', 'capacity', 'status'] as const;
