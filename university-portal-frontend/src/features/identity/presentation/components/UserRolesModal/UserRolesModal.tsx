import { Button } from '@/shared/presentation/components/Button';
import { CheckboxGroup } from '@/shared/presentation/components/CheckboxGroup';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import type { ManagedUser } from '../../../domain/entities/ManagedUser';
import { roleLabel, userAdminContent as t } from '../../content/userAdminContent';
import styles from './UserRolesModal.module.css';
import { useUserRolesModal } from './useUserRolesModal';

export interface UserRolesModalProps {
  readonly user: ManagedUser;
  /** The signed-in administrator, used to block self-lockout. */
  readonly actorId: string;
  readonly onClose: () => void;
}

/** View only. Edit which roles one user holds. */
export function UserRolesModal({ user, actorId, onClose }: UserRolesModalProps) {
  const m = useUserRolesModal(user, actorId, onClose);
  return (
    <Modal title={t.rolesModal.title(user.fullName ?? user.email)} onClose={onClose}>
      <div className={styles['body']}>
        {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
        {m.rolesLoading ? <p>{t.form.rolesLoading}</p> : (
          <CheckboxGroup
            legend={t.form.roles}
            options={m.options.map((name) => ({ value: name, label: roleLabel(name) }))}
            value={m.selected}
            onChange={m.setSelected}
            error={m.rolesError}
          />
        )}
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button variant="accent" loading={m.isSaving} disabled={!m.changed} onClick={() => void m.save()}>
            {m.isSaving ? commonContent.actions.saving : t.rolesModal.save}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
