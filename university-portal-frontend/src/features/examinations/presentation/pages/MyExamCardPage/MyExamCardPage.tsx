import { SemesterSelect } from '@/features/calendar';
import { RegistrationCategoryBadge } from '@/features/registration';
import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import type { ExamEligibilityEntry } from '../../../domain/entities/ExamCard';
import { ExamCardView } from '../../components/ExamCardView';
import { describeExamReason, examContent } from '../../content/examContent';
import styles from './MyExamCardPage.module.css';
import { useMyExamCardPage } from './useMyExamCardPage';

const t = examContent.my;

const columns: DataTableColumn<ExamEligibilityEntry>[] = [
  { key: 'unit', header: t.columns.unit, render: (e) => (<><strong>{e.unitCode}</strong><span className={styles['sub']}>{e.unitName}</span></>) },
  { key: 'type', header: t.columns.type, render: (e) => <RegistrationCategoryBadge category={e.category} /> },
  {
    key: 'eligibility',
    header: t.columns.eligibility,
    render: (e) => e.eligible
      ? <StatusBadge tone="success" label={t.eligible} />
      : (
        <>
          <StatusBadge tone="danger" label={t.notEligible} />
          <ul className={styles['reasons']}>{e.reasons.map((code) => <li key={code}>{describeExamReason(code)}</li>)}</ul>
        </>
      ),
  },
];

/** View only: renders the model from useMyExamCardPage. */
export function MyExamCardPage() {
  const m = useMyExamCardPage();
  return (
    <section>
      <PageHeader title={t.title} description={t.description} />
      <div className={styles['semester']}>
        <SemesterSelect label={t.semester} value={m.semesterId} onChange={m.changeSemester} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <h2 className={styles['heading']}>{t.eligibilityHeading}</h2>
      {m.semesterId === '' ? <p>{t.pickSemester}</p> : (
        <>
          <DataTable columns={columns} rows={m.entries} getRowKey={(e) => `${e.unitCode}:${e.category}`} isLoading={m.eligibilityLoading} emptyMessage={t.eligibilityEmpty} />
          <div className={styles['generate']}>
            <Button variant="accent" disabled={!m.canGenerate} loading={m.isGenerating} onClick={() => void m.generateCard()}>
              {m.isGenerating ? t.generating : t.generate}
            </Button>
            <p className={styles['hint']}>{!m.eligibilityLoading && m.entries.length > 0 && !m.canGenerate ? t.noneEligible : t.generateHint}</p>
          </div>
        </>
      )}
      <h2 className={styles['heading']}>{t.cardsHeading}</h2>
      {!m.cardsLoading && m.cards.length === 0 ? <p>{t.cardsEmpty}</p> : null}
      <div className={styles['cards']}>
        {m.cards.map((card) => (
          <ExamCardView key={card.reference} card={card} isDownloading={m.downloadingRef === card.reference} onDownload={(c) => void m.downloadCard(c)} />
        ))}
      </div>
    </section>
  );
}
