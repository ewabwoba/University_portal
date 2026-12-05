import type { CardVerification, ExamCard, ExamEligibilityEntry } from '../../domain/entities/ExamCard';
import type { ExamCardRepository } from '../../domain/repositories/ExamCardRepository';
import type { ExamCardsApi } from '../api/examCardsApi';
import { toCardVerification, toEligibilityEntry, toExamCard } from '../mappers/examCardMapper';

export class HttpExamCardRepository implements ExamCardRepository {
  constructor(private readonly api: ExamCardsApi) {}

  async getMyEligibility(semesterId: string): Promise<readonly ExamEligibilityEntry[]> {
    return (await this.api.getMyEligibility(semesterId)).map(toEligibilityEntry);
  }
  async listMyCards(): Promise<readonly ExamCard[]> {
    return (await this.api.listMyCards()).map(toExamCard);
  }
  async generateMyCard(semesterId: string): Promise<ExamCard> {
    return toExamCard(await this.api.generateMyCard(semesterId));
  }
  downloadCardPdf(reference: string): Promise<Blob> {
    return this.api.downloadCardPdf(reference);
  }
  async verify(reference: string): Promise<CardVerification> {
    return toCardVerification(await this.api.verify(reference));
  }
}
