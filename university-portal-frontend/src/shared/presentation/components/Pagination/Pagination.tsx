import { commonContent } from '../../content/commonContent';
import { Button } from '../Button';
import styles from './Pagination.module.css';

export interface PaginationProps {
  readonly page: number;
  readonly totalPages: number;
  readonly total: number;
  readonly onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  const { previous, next, summary } = commonContent.pagination;
  const lastPage = Math.max(totalPages, 1);
  return (
    <nav className={styles['bar']} aria-label="Pagination">
      <span className={styles['summary']}>{summary(page, lastPage, total)}</span>
      <div className={styles['buttons']}>
        <Button variant="ghost" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>{previous}</Button>
        <Button variant="ghost" disabled={page >= lastPage} onClick={() => onPageChange(page + 1)}>{next}</Button>
      </div>
    </nav>
  );
}
