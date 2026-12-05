import type { Programme } from '../../domain/entities/Programme';
import type { ProgrammeDto } from '../api/programmesApi';

export const toProgramme = (dto: ProgrammeDto): Programme => ({
  id: dto.id,
  departmentId: dto.departmentId,
  code: dto.code,
  name: dto.name,
  awardType: dto.awardType,
  durationYears: dto.durationYears,
  currentCurriculumVersion: dto.currentCurriculumVersion,
  isActive: dto.isActive,
});
