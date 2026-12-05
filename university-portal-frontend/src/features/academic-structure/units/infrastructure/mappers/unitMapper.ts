import type { Unit } from '../../domain/entities/Unit';
import type { UnitDto } from '../api/unitsApi';

export const toUnit = (dto: UnitDto): Unit => ({
  id: dto.id,
  code: dto.code,
  name: dto.name,
  creditPoints: dto.creditPoints,
  isActive: dto.isActive,
});
