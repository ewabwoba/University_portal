import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyDto } from '../api/facultiesApi';

export const toFaculty = (dto: FacultyDto): Faculty => ({
  id: dto.id,
  campusId: dto.campusId,
  code: dto.code,
  name: dto.name,
  isActive: dto.isActive,
});
