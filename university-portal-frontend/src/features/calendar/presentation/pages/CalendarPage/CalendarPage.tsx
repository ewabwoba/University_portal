import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { LoadingState } from '@/shared/presentation/components/LoadingState';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { AcademicYearSection } from '../../components/AcademicYearSection';
import { CurrentSemesterBanner } from '../../components/CurrentSemesterBanner';
import { SemesterFormModal } from '../../components/SemesterFormModal';
import { YearFormModal } from '../../components/YearFormModal';
import { calendarContent as t } from '../../content/calendarContent';
import { useCalendarPage } from './useCalendarPage';

/** View only: renders the model from useCalendarPage. */
export function CalendarPage() {
  const m = useCalendarPage();
  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canManage ? <Button variant="accent" onClick={m.openAddYear}>{t.addYear}</Button> : null}
      />
      <CurrentSemesterBanner semester={m.currentSemester} />
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      {m.isLoading ? <LoadingState label={commonContent.table.loading} /> : null}
      {!m.isLoading && m.years.length === 0 && !m.error ? <p>{t.empty}</p> : null}
      {m.years.map((year) => (
        <AcademicYearSection
          key={year.id}
          year={year}
          canManage={m.canManage}
          now={m.now}
          onEditYear={m.openEditYear}
          onAddSemester={m.openAddSemester}
          onEditSemester={m.openEditSemester}
        />
      ))}
      {m.years.length > 0 ? <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} /> : null}
      {m.modal.mode === 'year' ? <YearFormModal year={m.modal.year} onClose={m.closeModal} /> : null}
      {m.modal.mode === 'semester' ? <SemesterFormModal year={m.modal.year} semester={m.modal.semester} onClose={m.closeModal} /> : null}
    </section>
  );
}
