import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AcademicYear } from '../../domain/entities/AcademicYear';
import type { CalendarRepository } from '../../domain/repositories/CalendarRepository';

export interface ListYearsInput {
  readonly page?: number;
  readonly limit?: number;
}

export function createListAcademicYearsUseCase(repo: CalendarRepository): UseCase<ListYearsInput, Paginated<AcademicYear>> {
  return { execute: (input) => repo.listYears(input) };
}
