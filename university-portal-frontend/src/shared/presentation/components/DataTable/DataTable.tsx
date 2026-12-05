import type { ReactNode } from 'react';
import { commonContent } from '../../content/commonContent';
import styles from './DataTable.module.css';

export interface DataTableColumn<T> {
  readonly key: string;
  readonly header: string;
  readonly render: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  readonly columns: readonly DataTableColumn<T>[];
  readonly rows: readonly T[];
  readonly getRowKey: (row: T) => string;
  readonly isLoading?: boolean;
  readonly emptyMessage?: string;
}

/** Generic read-only table with loading and empty states. Scrolls sideways on narrow screens. */
export function DataTable<T>({ columns, rows, getRowKey, isLoading = false, emptyMessage }: DataTableProps<T>) {
  return (
    <div className={styles['wrapper']}>
      <table className={styles['table']}>
        <thead>
          <tr>{columns.map((column) => <th key={column.key} scope="col">{column.header}</th>)}</tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr><td colSpan={columns.length} className={styles['message']}>{commonContent.table.loading}</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={columns.length} className={styles['message']}>{emptyMessage ?? commonContent.table.empty}</td></tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((column) => <td key={column.key}>{column.render(row)}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
