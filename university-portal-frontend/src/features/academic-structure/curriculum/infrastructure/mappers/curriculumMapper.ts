import type { Curriculum, CurriculumEntry } from '../../domain/entities/CurriculumEntry';
import type { CurriculumEntryDto, CurriculumViewDto } from '../api/curriculumApi';

export const toCurriculumEntry = (dto: CurriculumEntryDto): CurriculumEntry => ({
  id: dto.id,
  programmeId: dto.programmeId,
  curriculumVersion: dto.curriculumVersion,
  unitId: dto.unitId,
  unitCode: dto.unitCode,
  unitName: dto.unitName,
  creditPoints: dto.creditPoints,
  studyYear: dto.studyYear,
  recommendedSemester: dto.recommendedSemester,
  isCompulsory: dto.isCompulsory,
  prerequisiteIds: dto.prerequisiteIds,
});

export const toCurriculum = (dto: CurriculumViewDto): Curriculum => ({
  programmeId: dto.programmeId,
  curriculumVersion: dto.curriculumVersion,
  entries: dto.entries.map(toCurriculumEntry),
});
