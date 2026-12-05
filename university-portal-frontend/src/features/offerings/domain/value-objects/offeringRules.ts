import type { Offering } from '../entities/Offering';

export const OFFERING_STATUSES = ['OPEN', 'CLOSED', 'CANCELLED'] as const;
export type OfferingStatus = (typeof OFFERING_STATUSES)[number];

export const isOfferingStatus = (value: string): value is OfferingStatus => (OFFERING_STATUSES as readonly string[]).includes(value);

/** Backend bounds. */
export const MIN_OFFERING_CAPACITY = 1;
export const MAX_OFFERING_CAPACITY = 5_000;
export const DEFAULT_CLASS_GROUP = 'A';
const CLASS_GROUP_PATTERN = /^[A-Z0-9]{1,10}$/;

/** Trims and upper-cases a class group, as the backend does. */
export const normalizeClassGroup = (raw: string): string => raw.trim().toUpperCase();
export const isValidClassGroup = (normalized: string): boolean => CLASS_GROUP_PATTERN.test(normalized);

export const isValidCapacity = (capacity: number): boolean =>
  Number.isInteger(capacity) && capacity >= MIN_OFFERING_CAPACITY && capacity <= MAX_OFFERING_CAPACITY;

/** A cancelled offering is final: it cannot be changed or reopened. */
export const isCancelled = (offering: Pick<Offering, 'status'>): boolean => offering.status === 'CANCELLED';

/** Capacity may never drop below the students already enrolled. */
export const minimumCapacity = (offering: Pick<Offering, 'enrolledCount'>): number => Math.max(MIN_OFFERING_CAPACITY, offering.enrolledCount);

/** Cancelling is only allowed while nobody is enrolled. */
export const canCancel = (offering: Pick<Offering, 'status' | 'enrolledCount'>): boolean =>
  !isCancelled(offering) && offering.enrolledCount === 0;
