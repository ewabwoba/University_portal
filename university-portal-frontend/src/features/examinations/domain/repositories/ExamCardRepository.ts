import type { CardVerification, ExamCard, ExamEligibilityEntry } from '../entities/ExamCard';

/** Port for eligibility and exam cards. Implemented in infrastructure/repositories. */
export interface ExamCardRepository {
  getMyEligibility(semesterId: string): Promise<readonly ExamEligibilityEntry[]>;
  listMyCards(): Promise<readonly ExamCard[]>;
  /** The backend re-checks eligibility, builds the card from eligible entries only, and assigns its reference. */
  generateMyCard(semesterId: string): Promise<ExamCard>;
  downloadCardPdf(reference: string): Promise<Blob>;
  /** Public: no sign-in needed. */
  verify(reference: string): Promise<CardVerification>;
}
