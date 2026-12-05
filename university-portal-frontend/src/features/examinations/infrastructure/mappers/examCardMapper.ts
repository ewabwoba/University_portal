import { REGISTRATION_CATEGORIES, type RegistrationCategory } from '@/features/registration';
import { AppError } from '@/shared/domain/errors/AppError';
import {
  EXAM_CARD_STATUSES,
  type CardVerification,
  type ExamCard,
  type ExamCardEntry,
  type ExamCardStatus,
  type ExamEligibilityEntry,
} from '../../domain/entities/ExamCard';
import type { CardVerificationDto, ExamCardDto, ExamCardEntryDto, ExamEligibilityDto } from '../api/examCardsApi';

const isCategory = (value: string): value is RegistrationCategory => (REGISTRATION_CATEGORIES as readonly string[]).includes(value);
const isStatus = (value: string): value is ExamCardStatus => (EXAM_CARD_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown category: an entry must never be shown as the wrong kind of examination. */
function readCategory(value: string): RegistrationCategory {
  if (!isCategory(value)) throw new AppError({ kind: 'unknown', message: `Unrecognised examination category: ${value}` });
  return value;
}

/** Fails loudly on an unknown status: guessing could present a revoked card as valid. */
function readStatus(value: string): ExamCardStatus {
  if (!isStatus(value)) throw new AppError({ kind: 'unknown', message: `Unrecognised exam card status: ${value}` });
  return value;
}

export const toEligibilityEntry = (dto: ExamEligibilityDto): ExamEligibilityEntry => ({
  unitCode: dto.unitCode,
  unitName: dto.unitName,
  category: readCategory(dto.category),
  eligible: dto.eligible,
  reasons: dto.reasons ?? [],
});

const toEntry = (dto: ExamCardEntryDto): ExamCardEntry => ({
  unitCode: dto.unitCode,
  unitName: dto.unitName,
  category: readCategory(dto.category),
  examDate: dto.examDate ?? null,
  venue: dto.venue ?? null,
});

export const toExamCard = (dto: ExamCardDto): ExamCard => ({
  reference: dto.reference,
  status: readStatus(dto.status),
  issuedAt: dto.issuedAt,
  semesterLabel: dto.semesterLabel,
  studentName: dto.studentName,
  registrationNumber: dto.registrationNumber,
  programmeName: dto.programmeName,
  entries: dto.entries.map(toEntry),
});

export const toCardVerification = (dto: CardVerificationDto): CardVerification => ({
  status: readStatus(dto.status),
  studentName: dto.studentName,
  registrationNumber: dto.registrationNumber,
  semesterLabel: dto.semesterLabel,
  issuedAt: dto.issuedAt,
  entries: dto.entries.map((entry) => ({ unitCode: entry.unitCode, unitName: entry.unitName, category: readCategory(entry.category) })),
});
