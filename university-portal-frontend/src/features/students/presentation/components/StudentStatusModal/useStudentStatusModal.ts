import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { SAME_STATUS_CODE } from '../../../application/use-cases/manageStudents';
import { STUDENT_STATUSES, type Student, type StudentStatus } from '../../../domain/entities/Student';
import { studentContent } from '../../content/studentContent';
import { useChangeStudentStatus } from '../../hooks/useStudents';

const isStatus = (value: string): value is StudentStatus => (STUDENT_STATUSES as readonly string[]).includes(value);

/** Logic for StudentStatusModal: pick a new status and record why. */
export function useStudentStatusModal(student: Student, onDone: () => void) {
  const change = useChangeStudentStatus();
  const [status, setStatus] = useState<StudentStatus | ''>('');
  const [reason, setReason] = useState('');
  const [statusError, setStatusError] = useState<string | undefined>(undefined);
  const [reasonError, setReasonError] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<ErrorView | null>(null);

  const submit = async (): Promise<void> => {
    setStatusError(undefined);
    setReasonError(undefined);
    setFormError(null);
    if (status === '') {
      setStatusError(studentContent.validation.issue.required);
      return;
    }
    try {
      await change.mutateAsync({ student, status, reason });
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === SAME_STATUS_CODE) setStatusError(studentContent.statusModal.unchanged);
      else if (isAppError(error) && error.fieldErrors.some((f) => f.field === 'reason')) {
        const code = error.fieldErrors[0]?.messages[0];
        setReasonError(code === 'too_long' ? studentContent.validation.reasonTooLong : studentContent.validation.issue.required);
      } else setFormError(describeAppError(error));
    }
  };

  return {
    options: STUDENT_STATUSES.filter((s) => s !== student.status),
    status,
    reason,
    statusError,
    reasonError,
    formError,
    isWorking: change.isPending,
    changeStatus: (value: string): void => setStatus(isStatus(value) ? value : ''),
    changeReason: setReason,
    submit,
  };
}
