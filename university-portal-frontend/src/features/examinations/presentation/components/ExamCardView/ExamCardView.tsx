import { RegistrationCategoryBadge } from '@/features/registration';
import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { formatDate, formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { ExamCard, ExamCardEntry } from '../../../domain/entities/ExamCard';
import { isCardUsable, sortEntries } from '../../../domain/value-objects/examCardRules';
import { examContent } from '../../content/examContent';
import { verificationUrl } from '../../content/verificationUrl';
import styles from './ExamCardView.module.css';

export interface ExamCardViewProps {
  readonly card: ExamCard;
  readonly isDownloading: boolean;
  readonly onDownload: (card: ExamCard) => void;
}

const t = examContent.card;

const columns: DataTableColumn<ExamCardEntry>[] = [
  { key: 'unit', header: t.columns.unit, render: (e) => (<><strong>{e.unitCode}</strong><span className={styles['sub']}>{e.unitName}</span></>) },
  { key: 'type', header: t.columns.type, render: (e) => <RegistrationCategoryBadge category={e.category} /> },
  { key: 'date', header: t.columns.date, render: (e) => (e.examDate ? formatDate(e.examDate) : t.noDate) },
  { key: 'venue', header: t.columns.venue, render: (e) => e.venue ?? t.noVenue },
];

/** View only: one issued exam card with its entries and verification code. */
export function ExamCardView({ card, isDownloading, onDownload }: ExamCardViewProps) {
  const usable = isCardUsable(card);
  return (
    <article className={styles['card']}>
      <div className={styles['head']}>
        <h3 className={styles['title']}>{t.heading(card.semesterLabel)}</h3>
        <StatusBadge tone={usable ? 'success' : 'danger'} label={examContent.statuses[card.status]} />
      </div>
      <dl className={styles['meta']}>
        <dt>{t.student}</dt><dd>{`${card.studentName} (${card.registrationNumber})`}</dd>
        <dt>{t.programme}</dt><dd>{card.programmeName}</dd>
        <dt>{t.issued}</dt><dd>{formatDateTime(card.issuedAt)}</dd>
        <dt>{t.reference}</dt><dd className={styles['code']}>{card.reference}</dd>
      </dl>
      {!usable ? <p role="alert" className={styles['notice']}>{t.revoked}</p> : null}
      <DataTable columns={columns} rows={sortEntries(card.entries)} getRowKey={(e) => `${e.unitCode}:${e.category}`} emptyMessage="" />
      <p className={styles['verify']}>{`${t.verifyAt} ${verificationUrl(card.reference)}`}</p>
      {usable ? (
        <div className={styles['actions']}>
          <Button variant="accent" loading={isDownloading} onClick={() => onDownload(card)}>{isDownloading ? t.downloading : t.download}</Button>
        </div>
      ) : null}
    </article>
  );
}
