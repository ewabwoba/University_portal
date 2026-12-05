import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { Modal } from '@/shared/presentation/components/Modal';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import { computeAuditChanges, type AuditFieldChange } from '../../../domain/value-objects/auditDiff';
import type { AuditLogEntry } from '../../../domain/entities/AuditLogEntry';
import { auditContent as t } from '../../content/auditContent';
import { formatAuditValue } from '../../content/formatAuditValue';
import styles from './AuditDetailModal.module.css';

export interface AuditDetailModalProps {
  readonly entry: AuditLogEntry;
  readonly onClose: () => void;
}

/** View only: who did what, to which record, and which fields changed. */
export function AuditDetailModal({ entry, onClose }: AuditDetailModalProps) {
  const changes = computeAuditChanges(entry.before, entry.after);
  const columns: DataTableColumn<AuditFieldChange>[] = [
    { key: 'field', header: t.detail.field, render: (c) => <strong>{c.field}</strong> },
    { key: 'before', header: t.detail.before, render: (c) => <span className={styles['value']}>{formatAuditValue(c.before)}</span> },
    { key: 'after', header: t.detail.after, render: (c) => <span className={styles['value']}>{formatAuditValue(c.after)}</span> },
  ];
  return (
    <Modal title={entry.action} onClose={onClose}>
      <dl className={styles['meta']}>
        <dt>{t.detail.when}</dt><dd>{formatDateTime(entry.occurredAt)}</dd>
        <dt>{t.detail.actor}</dt><dd>{entry.actorEmail ?? t.unknownActor}</dd>
        <dt>{t.detail.record}</dt><dd>{`${entry.entityType} ${entry.entityId}`}</dd>
        {entry.correlationId ? (<><dt>{t.detail.reference}</dt><dd>{entry.correlationId}</dd></>) : null}
      </dl>
      <h3 className={styles['heading']}>{t.detail.changes}</h3>
      <DataTable columns={columns} rows={changes} getRowKey={(c) => c.field} emptyMessage={t.detail.noChanges} />
      <div className={styles['actions']}><Button variant="ghost" onClick={onClose}>{t.detail.close}</Button></div>
    </Modal>
  );
}
