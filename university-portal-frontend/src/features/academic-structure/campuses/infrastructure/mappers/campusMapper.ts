import type { Campus } from '../../domain/entities/Campus';
import type { CampusDto } from '../api/campusesApi';

export const toCampus = (dto: CampusDto): Campus => ({
  id: dto.id,
  code: dto.code,
  name: dto.name,
  location: dto.location ?? null,
  isActive: dto.isActive,
});
