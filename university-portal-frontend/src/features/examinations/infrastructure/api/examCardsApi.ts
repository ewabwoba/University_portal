import type { HttpClient } from '@/shared/application/ports/HttpClient';

/** Wire formats. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface ExamEligibilityDto {
  readonly unitCode: string;
  readonly unitName: string;
  readonly category: string;
  readonly eligible: boolean;
  readonly reasons?: readonly string[];
}

export interface ExamCardEntryDto {
  readonly unitCode: string;
  readonly unitName: string;
  readonly category: string;
  readonly examDate?: string | null;
  readonly venue?: string | null;
}

export interface ExamCardDto {
  readonly reference: string;
  readonly status: string;
  readonly issuedAt: string;
  readonly semesterLabel: string;
  readonly studentName: string;
  readonly registrationNumber: string;
  readonly programmeName: string;
  readonly entries: readonly ExamCardEntryDto[];
}

export interface CardVerificationDto {
  readonly status: string;
  readonly studentName: string;
  readonly registrationNumber: string;
  readonly semesterLabel: string;
  readonly issuedAt: string;
  readonly entries: readonly { readonly unitCode: string; readonly unitName: string; readonly category: string }[];
}

export interface ExamCardsApi {
  getMyEligibility(semesterId: string): Promise<readonly ExamEligibilityDto[]>;
  listMyCards(): Promise<readonly ExamCardDto[]>;
  generateMyCard(semesterId: string): Promise<ExamCardDto>;
  downloadCardPdf(reference: string): Promise<Blob>;
  verify(reference: string): Promise<CardVerificationDto>;
}

export function createExamCardsApi(http: HttpClient): ExamCardsApi {
  const ref = (reference: string): string => encodeURIComponent(reference);
  return {
    getMyEligibility: (semesterId) => http.get<readonly ExamEligibilityDto[]>('/me/exam-eligibility', { query: { semesterId } }),
    listMyCards: () => http.get<readonly ExamCardDto[]>('/me/exam-cards'),
    generateMyCard: (semesterId) => http.post<ExamCardDto>('/me/exam-cards', { semesterId }, { idempotent: true }),
    downloadCardPdf: (reference) => http.getBlob(`/me/exam-cards/${ref(reference)}/pdf`),
    verify: (reference) => http.get<CardVerificationDto>(`/exam-cards/verify/${ref(reference)}`, { skipAuth: true }),
  };
}
