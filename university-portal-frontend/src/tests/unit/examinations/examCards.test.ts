import { describe, expect, it, vi } from 'vitest';
import {
  createDownloadExamCardUseCase,
  createGenerateExamCardUseCase,
  createGetMyEligibilityUseCase,
  createVerifyExamCardUseCase,
} from '@/features/examinations/application/use-cases/manageExamCards';
import type { ExamCard, ExamEligibilityEntry } from '@/features/examinations/domain/entities/ExamCard';
import type { ExamCardRepository } from '@/features/examinations/domain/repositories/ExamCardRepository';
import { canGenerateCard, eligibleEntries, isCardUsable, isPlausibleReference, pdfFilename, sortEntries } from '@/features/examinations/domain/value-objects/examCardRules';
import { createExamCardsApi, type ExamCardDto } from '@/features/examinations/infrastructure/api/examCardsApi';
import { toCardVerification, toExamCard } from '@/features/examinations/infrastructure/mappers/examCardMapper';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';
import { triggerBrowserDownload } from '@/shared/presentation/hooks/useFileDownload';

const card: ExamCard = {
  reference: 'EC-2026-000123', status: 'VALID', issuedAt: '2026-12-01T08:00:00Z', semesterLabel: '2026/2027 S1',
  studentName: 'A B', registrationNumber: 'R1', programmeName: 'BSc SE', entries: [],
};
const eligible: ExamEligibilityEntry = { unitCode: 'CS101', unitName: 'Intro', category: 'NORMAL', eligible: true, reasons: [] };
const blocked: ExamEligibilityEntry = { unitCode: 'CS201', unitName: 'Data', category: 'RETAKE', eligible: false, reasons: ['HOLD'] };

const fakeRepo = (): ExamCardRepository => ({
  getMyEligibility: vi.fn(async () => [eligible, blocked]),
  listMyCards: vi.fn(async () => [card]),
  generateMyCard: vi.fn(async () => card),
  downloadCardPdf: vi.fn(async () => new Blob(['pdf'])),
  verify: vi.fn(async () => ({ status: 'VALID' as const, studentName: 'A B', registrationNumber: 'R1', semesterLabel: 'S', issuedAt: '2026-12-01T08:00:00Z', entries: [] })),
});

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('exam card rules (BR-09)', () => {
  it('generates a card only when at least one entry is eligible', () => {
    expect(canGenerateCard([eligible, blocked])).toBe(true);
    expect(canGenerateCard([blocked])).toBe(false);
    expect(canGenerateCard([])).toBe(false);
    expect(eligibleEntries([eligible, blocked])).toEqual([eligible]);
  });
  it('treats only a valid card as usable', () => {
    expect(isCardUsable(card)).toBe(true);
    expect(isCardUsable({ status: 'REVOKED' })).toBe(false);
  });
  it('accepts plausible verification codes and rejects malformed ones', () => {
    expect(isPlausibleReference('EC-2026-000123')).toBe(true);
    for (const bad of ['', 'abc', 'has space', '../etc/passwd', 'x'.repeat(65), 'a/b/c/d/e/f']) expect(isPlausibleReference(bad)).toBe(false);
  });
  it('names the PDF after the card reference', () => {
    expect(pdfFilename(card)).toBe('exam-card-EC-2026-000123.pdf');
  });
  it('sorts by date with undated entries last, then by unit code', () => {
    const e = (unitCode: string, examDate: string | null) => ({ unitCode, unitName: unitCode, category: 'NORMAL' as const, examDate, venue: null });
    expect(sortEntries([e('B', null), e('C', '2026-12-10'), e('A', null), e('D', '2026-12-02'), e('E', '2026-12-10')]).map((x) => x.unitCode)).toEqual(['D', 'C', 'E', 'A', 'B']);
  });
});

describe('use cases', () => {
  it('requires a semester before loading eligibility', async () => {
    const repo = fakeRepo();
    const error = await thrown(createGetMyEligibilityUseCase(repo).execute(''));
    expect(error.fieldErrors[0]?.field).toBe('semesterId');
    expect(repo.getMyEligibility).not.toHaveBeenCalled();
  });
  it('generates a card when something is eligible and refuses when nothing is', async () => {
    const repo = fakeRepo();
    await createGenerateExamCardUseCase(repo).execute({ semesterId: 's1', entries: [eligible, blocked] });
    expect(repo.generateMyCard).toHaveBeenCalledWith('s1');
    const error = await thrown(createGenerateExamCardUseCase(repo).execute({ semesterId: 's1', entries: [blocked] }));
    expect(error.code).toBe('EXAM_NO_ELIGIBLE_UNITS');
    expect(repo.generateMyCard).toHaveBeenCalledTimes(1);
  });
  it('downloads a valid card with a filename and refuses a revoked one', async () => {
    const repo = fakeRepo();
    const file = await createDownloadExamCardUseCase(repo).execute(card);
    expect(file.filename).toBe('exam-card-EC-2026-000123.pdf');
    expect(repo.downloadCardPdf).toHaveBeenCalledWith('EC-2026-000123');
    const error = await thrown(createDownloadExamCardUseCase(repo).execute({ ...card, status: 'REVOKED' }));
    expect(error.code).toBe('EXAM_CARD_REVOKED');
    expect(repo.downloadCardPdf).toHaveBeenCalledTimes(1);
  });
  it('answers a malformed verification code as not found without calling the API', async () => {
    const repo = fakeRepo();
    const error = await thrown(createVerifyExamCardUseCase(repo).execute('../x'));
    expect(error.kind).toBe('not_found');
    expect(repo.verify).not.toHaveBeenCalled();
    await createVerifyExamCardUseCase(repo).execute(' EC-2026-000123 ');
    expect(repo.verify).toHaveBeenCalledWith('EC-2026-000123');
  });
});

describe('createExamCardsApi', () => {
  const http = (): HttpClient => ({
    get: vi.fn(async () => ({})) as HttpClient['get'],
    post: vi.fn(async () => ({})) as HttpClient['post'],
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    getBlob: vi.fn(async () => new Blob(['pdf'])),
  } as unknown as HttpClient);

  it('verifies without sending credentials (public) and encodes the code', async () => {
    const client = http();
    await createExamCardsApi(client).verify('A/B');
    expect(client.get).toHaveBeenCalledWith('/exam-cards/verify/A%2FB', { skipAuth: true });
  });
  it('downloads the PDF through the authenticated blob call', async () => {
    const client = http();
    await createExamCardsApi(client).downloadCardPdf('EC-1');
    expect(client.getBlob).toHaveBeenCalledWith('/me/exam-cards/EC-1/pdf');
  });
  it('generates with an idempotency key', async () => {
    const client = http();
    await createExamCardsApi(client).generateMyCard('s1');
    expect(client.post).toHaveBeenCalledWith('/me/exam-cards', { semesterId: 's1' }, { idempotent: true });
  });
});

describe('mappers', () => {
  const dto: ExamCardDto = {
    reference: 'EC-1', status: 'VALID', issuedAt: '2026-12-01T00:00:00Z', semesterLabel: 'S', studentName: 'A', registrationNumber: 'R',
    programmeName: 'P', entries: [{ unitCode: 'U', unitName: 'N', category: 'SUPPLEMENTARY' }],
  };
  it('keeps each entry category and defaults a missing date and venue to null', () => {
    expect(toExamCard(dto).entries[0]).toMatchObject({ category: 'SUPPLEMENTARY', examDate: null, venue: null });
  });
  it('fails loudly on an unknown status or entry category', () => {
    expect(() => toExamCard({ ...dto, status: 'EXPIRED' })).toThrow(AppError);
    expect(() => toExamCard({ ...dto, entries: [{ unitCode: 'U', unitName: 'N', category: 'RESIT' }] })).toThrow(AppError);
    expect(() => toCardVerification({ status: 'EXPIRED', studentName: 'A', registrationNumber: 'R', semesterLabel: 'S', issuedAt: 'x', entries: [] })).toThrow(AppError);
  });
});

describe('triggerBrowserDownload', () => {
  it('clicks a temporary link with the filename and releases the object URL', () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn(() => 'blob:test');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe('card.pdf');
      expect(this.href).toBe('blob:test');
    });
    triggerBrowserDownload({ blob: new Blob(['x']), filename: 'card.pdf' });
    expect(click).toHaveBeenCalledTimes(1);
    expect(document.querySelector('a[download]')).toBeNull();
    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test');
    click.mockRestore();
    vi.useRealTimers();
  });
});
