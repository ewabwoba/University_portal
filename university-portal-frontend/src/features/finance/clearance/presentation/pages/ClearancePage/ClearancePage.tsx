import { SemesterSelect } from '@/features/calendar';
import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import { clearanceContent as t } from '../../content/clearanceContent';
import styles from './ClearancePage.module.css';
import { useClearancePage } from './useClearancePage';

/** View only: renders the model from useClearancePage. */
export function ClearancePage() {
  const m = useClearancePage();
  const r = m.result;
  return (
    <section>
      <PageHeader title={t.title} description={t.description} />
      <form className={styles['form']} onSubmit={(e) => { e.preventDefault(); m.submit(); }} noValidate>
        <Input label={t.form.registrationNumber} autoComplete="off" value={m.registrationNumber} error={m.fieldErrors.registrationNumber} onChange={(e) => m.changeRegistrationNumber(e.target.value)} />
        <SemesterSelect label={t.form.semester} value={m.semesterId} onChange={m.changeSemester} error={m.fieldErrors.semesterId} />
        <Button type="submit" variant="accent" loading={m.isChecking}>{m.isChecking ? t.form.checking : t.form.submit}</Button>
      </form>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      {m.notFound ? <p role="status">{t.notFound}</p> : null}
      {r ? (
        <div className={styles['card']}>
          <div className={styles['head']}>
            <h2 className={styles['name']}>{`${r.studentName} (${r.registrationNumber})`}</h2>
            <StatusBadge tone={r.cleared ? 'success' : 'danger'} label={r.cleared ? t.result.cleared : t.result.notCleared} />
          </div>
          <p>{r.cleared ? t.result.clearedNote : t.result.notClearedNote}</p>
          <progress className={styles['progress']} max={100} value={m.percent} aria-label={t.result.percent(m.percent)} />
          <dl className={styles['figures']}>
            <dt>{t.form.semester}</dt><dd>{r.semesterLabel}</dd>
            <dt>{t.result.billed}</dt><dd>{formatMoney(r.billedMinor)}</dd>
            <dt>{t.result.paid}</dt><dd>{`${formatMoney(r.paidMinor)} (${t.result.percent(m.percent)})`}</dd>
            {r.rule ? (<><dt>{t.result.rule}</dt><dd>{r.rule}</dd></>) : null}
            {r.decidedAt ? (<><dt>{t.result.decided}</dt><dd>{formatDateTime(r.decidedAt)}</dd></>) : null}
          </dl>
        </div>
      ) : null}
    </section>
  );
}
