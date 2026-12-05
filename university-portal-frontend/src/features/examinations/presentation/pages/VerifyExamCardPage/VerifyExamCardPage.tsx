import { RegistrationCategoryBadge } from '@/features/registration';
import { AuthLayout } from '@/shared/presentation/layouts/AuthLayout';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import { environment } from '@/shared/infrastructure/config/environment';
import { examContent } from '../../content/examContent';
import styles from './VerifyExamCardPage.module.css';
import { useVerifyExamCardPage } from './useVerifyExamCardPage';

const t = examContent.verify;

/** Public page (no sign-in): confirms an exam card from its verification code. */
export function VerifyExamCardPage() {
  const m = useVerifyExamCardPage();
  const r = m.result;
  return (
    <AuthLayout brand={environment.appName} headline={t.brandHeadline} subline={t.brandSubline} footer={t.footer}>
      <div className={styles['body']}>
        {m.isLoading ? <p role="status">{t.loading}</p> : null}
        {m.notFound ? <p role="alert">{t.notFound}</p> : null}
        {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
        {r ? (
          <>
            <div className={styles['head']}>
              <StatusBadge tone={m.valid ? 'success' : 'danger'} label={m.valid ? t.valid : t.revoked} />
            </div>
            <p>{m.valid ? t.validNote : t.revokedNote}</p>
            <dl className={styles['meta']}>
              <dt>{t.student}</dt><dd>{r.studentName}</dd>
              <dt>{t.registrationNumber}</dt><dd>{r.registrationNumber}</dd>
              <dt>{t.semester}</dt><dd>{r.semesterLabel}</dd>
              <dt>{t.issued}</dt><dd>{formatDateTime(r.issuedAt)}</dd>
            </dl>
            <h2>{t.units}</h2>
            <ul className={styles['units']}>
              {r.entries.map((entry) => (
                <li key={`${entry.unitCode}:${entry.category}`}>
                  <strong>{entry.unitCode}</strong> {entry.unitName} <RegistrationCategoryBadge category={entry.category} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </AuthLayout>
  );
}
