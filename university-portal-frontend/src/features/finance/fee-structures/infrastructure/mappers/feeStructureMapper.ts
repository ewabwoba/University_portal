import type { FeeStructure } from '../../domain/entities/FeeStructure';
import type { FeeStructureDto } from '../api/feeStructuresApi';

export const toFeeStructure = (dto: FeeStructureDto): FeeStructure => ({
  id: dto.id,
  programmeId: dto.programmeId,
  programmeName: dto.programmeName,
  semesterId: dto.semesterId,
  semesterLabel: dto.semesterLabel,
  category: dto.category,
  campusId: dto.campusId ?? null,
  campusName: dto.campusName ?? null,
  items: dto.items.map((item) => ({ name: item.name, amountMinor: item.amountMinor })),
});
