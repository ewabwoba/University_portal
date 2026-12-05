import type { CurrentSemester } from '../../../domain/entities/AcademicYear';
import { calendarContent } from '../../content/calendarContent';
import { formatDate } from '../../content/formatDates';
import styles from './CurrentSemesterBanner.module.css';

const t = calendarContent.current;

export interface CurrentSemesterBannerProps {
  /** Null when no semester is in progress today. */
  readonly semester: CurrentSemester | null;
}

/** Highlights the semester in progress. View only. */
export function CurrentSemesterBanner({ semester }: CurrentSemesterBannerProps) {
  return (
    <aside className={styles['banner']} aria-label={t.heading}>
      <p className={styles['label']}>{t.heading}</p>
      {semester ? (
        <>
          <p className={styles['title']}>{t.summary(semester.academicYearName, semester.name)}</p>
          <p className={styles['dates']}>{calendarContent.year.dates(formatDate(semester.startDate), formatDate(semester.endDate))}</p>
        </>
      ) : (
        <p className={styles['title']}>{t.none}</p>
      )}
    </aside>
  );
}
