import type { Offering } from '@/features/offerings/domain/entities/Offering';

/** An open offering with 40 of 100 seats taken. Override only what a test cares about. */
export const offering = (over: Partial<Offering> = {}): Offering => ({
  id: 'o1', unitId: 'u1', unitCode: 'BIT-2101', unitName: 'Databases', semesterId: 's1', semesterName: 'Semester 1',
  academicYearName: '2026/2027', classGroup: 'A', capacity: 100, enrolledCount: 40, seatsRemaining: 60, status: 'OPEN', ...over,
});
