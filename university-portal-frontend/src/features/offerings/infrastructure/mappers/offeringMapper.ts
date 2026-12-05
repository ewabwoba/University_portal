import type { Offering } from '../../domain/entities/Offering';
import type { OfferingDto } from '../api/offeringsApi';

export const toOffering = (dto: OfferingDto): Offering => ({
  id: dto.id,
  unitId: dto.unitId,
  unitCode: dto.unitCode,
  unitName: dto.unitName,
  semesterId: dto.semesterId,
  semesterName: dto.semesterName,
  academicYearName: dto.academicYearName,
  classGroup: dto.classGroup,
  capacity: dto.capacity,
  enrolledCount: dto.enrolledCount,
  seatsRemaining: dto.seatsRemaining,
  status: dto.status,
});
