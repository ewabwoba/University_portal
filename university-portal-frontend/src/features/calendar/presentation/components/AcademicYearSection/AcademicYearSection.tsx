import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import type { AcademicYear, Semester } from '../../../domain/entities/AcademicYear';
import { MAX_SEMESTERS_PER_YEAR, semesterPhase } from '../../../domain/value-objects/calendarRules';
import { calendarContent as t } from '../../content/calendarContent';
import { formatDate, formatDateTime } from '../../content/formatDates';
import styles from './AcademicYearSection.module.css';

export interface AcademicYearSectionProps {
  readonly year: AcademicYear;
  readonly canManage: boolean;
  /** Evaluated once per page load so every row shows a consistent status. */
  readonly now: Date;
  readonly onEditYear: (year: AcademicYear) => void;
  readonly onAddSemester: (year: AcademicYear) => void;
  readonly onEditSemester: (year: AcademicYear, semester: Semester) => void;
}

/** One academic year with its semesters. View only. */
export function AcademicYearSection({ year, canManage, now, onEditYear, onAddSemester, onEditSemester }: AcademicYearSectionProps) {
  const columns: DataTableColumn<Semester>[] = [
    { key: 'sequence', header: t.columns.sequence, render: (s) => s.sequence },
    { key: 'name', header: t.columns.name, render: (s) => <strong>{s.name}</strong> },
    { key: 'dates', header: t.columns.dates, render: (s) => t.year.dates(formatDate(s.startDate), formatDate(s.endDate)) },
    { key: 'registration', header: t.columns.registration, render: (s) => t.window(formatDateTime(s.registrationOpensAt), formatDateTime(s.registrationClosesAt)) },
    { key: 'addDrop', header: t.columns.addDrop, render: (s) => (s.addDropClosesAt ? formatDateTime(s.addDropClosesAt) : t.noAddDrop) },
    {
      key: 'status',
      header: t.columns.status,
      render: (s) => {
        const phase = semesterPhase(s, now);
        return <StatusBadge tone={phase === 'inProgress' || phase === 'registrationOpen' ? 'success' : 'neutral'} label={t.phase[phase]} />;
      },
    },
    ...(canManage
      ? [{ key: 'actions', header: t.columns.actions, render: (s: Semester) => <Button variant="ghost" onClick={() => onEditSemester(year, s)}>{t.edit}</Button> }]
      : []),
  ];

  return (
    <section className={styles['section']} aria-label={year.name}>
      <header className={styles['header']}>
        <div>
          <h2 className={styles['name']}>{year.name}</h2>
          <p className={styles['meta']}>
            {t.year.dates(formatDate(year.startDate), formatDate(year.endDate))}. {t.year.semesterCount(year.semesters.length)}
          </p>
        </div>
        {canManage ? (
          <div className={styles['actions']}>
            <Button variant="ghost" onClick={() => onEditYear(year)}>{t.year.editDates}</Button>
            {year.semesters.length < MAX_SEMESTERS_PER_YEAR ? (
              <Button variant="accent" onClick={() => onAddSemester(year)}>{t.year.addSemester}</Button>
            ) : null}
          </div>
        ) : null}
      </header>
      <DataTable columns={columns} rows={year.semesters} getRowKey={(s) => s.id} emptyMessage={t.year.noSemesters} />
    </section>
  );
}
