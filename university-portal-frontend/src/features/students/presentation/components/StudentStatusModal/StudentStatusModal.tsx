import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { Student } from '../../../domain/entities/Student';
import { studentContent as t } from '../../content/studentContent';
import styles from './StudentStatusModal.module.css';
import { useStudentStatusModal } from './useStudentStatusModal';

export interface StudentStatusModalProps {
  readonly student: Student;
  readonly onClose: () => void;
}

/** View only. Change a student's status with a recorded reason. */
export function StudentStatusModal({ student, onClose }: StudentStatusModalProps) {
  const m = useStudentStatusModal(student, onClose);
  const options = [{ value: '', label: t.form.categoryPlaceholder }, ...m.options.map((s) => ({ value: s, label: t.statuses[s] }))];
  return (
    <Modal title={t.statusModal.title(`${student.firstName} ${student.lastName}`)} onClose={onClose}>
      <div className={styles['body']}>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <p>{t.statusModal.current(t.statuses[student.status])}</p>
        <Select label={t.statusModal.newStatus} options={options} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
        {m.statusError ? <p role="alert" className={styles['hint']}>{m.statusError}</p> : null}
        <Input label={t.statusModal.reason} value={m.reason} error={m.reasonError} onChange={(e) => m.changeReason(e.target.value)} />
        <p className={styles['hint']}>{t.statusModal.reasonHint}</p>
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button variant="accent" loading={m.isWorking} onClick={() => void m.submit()}>{m.isWorking ? commonContent.actions.working : t.statusModal.submit}</Button>
        </div>
      </div>
    </Modal>
  );
}
