import type { ClearanceResult } from '../../domain/entities/ClearanceResult';
import type { ClearanceDto } from '../api/clearanceApi';

export const toClearanceResult = (dto: ClearanceDto): ClearanceResult => ({
  registrationNumber: dto.registrationNumber,
  studentName: dto.studentName,
  semesterLabel: dto.semesterLabel,
  cleared: dto.cleared,
  billedMinor: dto.billedMinor,
  paidMinor: dto.paidMinor,
  decidedAt: dto.decidedAt ?? null,
  rule: dto.rule ?? null,
});
