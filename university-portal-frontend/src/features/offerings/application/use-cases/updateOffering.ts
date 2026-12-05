import type { UseCase } from '@/shared/application/types/UseCase';
import type { Offering } from '../../domain/entities/Offering';
import type { OfferingChanges, OfferingRepository } from '../../domain/repositories/OfferingRepository';
import { canCancel, isCancelled, isValidCapacity, minimumCapacity } from '../../domain/value-objects/offeringRules';
import { OfferingErrorCodes, offeringError } from './offeringErrors';

export interface UpdateOfferingInput {
  /** The offering as currently loaded; used to check the rules and to send only real changes. */
  readonly offering: Offering;
  readonly changes: OfferingChanges;
}

/**
 * Applies the backend's rules locally: a cancelled offering is final, capacity cannot drop below
 * the enrolled count, and cancelling needs zero enrolments. Sends only fields that actually changed.
 */
export function createUpdateOfferingUseCase(repo: OfferingRepository): UseCase<UpdateOfferingInput, Offering> {
  return {
    async execute({ offering, changes }) {
      const capacity = changes.capacity !== undefined && changes.capacity !== offering.capacity ? changes.capacity : undefined;
      const status = changes.status !== undefined && changes.status !== offering.status ? changes.status : undefined;
      if (capacity === undefined && status === undefined) return offering;

      if (isCancelled(offering)) throw offeringError('conflict', OfferingErrorCodes.CANCELLED);
      if (capacity !== undefined && (!isValidCapacity(capacity) || capacity < minimumCapacity(offering))) {
        throw offeringError('conflict', OfferingErrorCodes.CAPACITY_BELOW_ENROLMENT, 'capacity');
      }
      if (status === 'CANCELLED' && !canCancel(offering)) throw offeringError('conflict', OfferingErrorCodes.HAS_ENROLMENTS, 'status');
      return repo.update(offering.id, { ...(capacity !== undefined ? { capacity } : {}), ...(status !== undefined ? { status } : {}) });
    },
  };
}
