import type { Department } from '../../domain/entities/Department';
import type { DepartmentDto } from '../api/departmentsApi';

export const toDepartment = (dto: DepartmentDto): Department => ({
  id: dto.id,
  facultyId: dto.facultyId,
  code: dto.code,
  name: dto.name,
  isActive: dto.isActive,
});
