import { Controller } from 'react-hook-form';
import { Button } from '@/shared/presentation/components/Button';
import { CheckboxGroup } from '@/shared/presentation/components/CheckboxGroup';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { roleLabel, userAdminContent as t } from '../../content/userAdminContent';
import styles from './UserFormModal.module.css';
import { useUserFormModal } from './useUserFormModal';

export interface UserFormModalProps {
  readonly onClose: () => void;
}

/** View only. Mount to open; unmount to close. */
export function UserFormModal({ onClose }: UserFormModalProps) {
  const m = useUserFormModal(onClose);
  const { register, control, formState: { errors } } = m.form;
  return (
    <Modal title={t.form.title} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <Input label={t.form.email} type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Input label={t.form.fullName} error={errors.fullName?.message} {...register('fullName')} />
        {m.rolesLoading ? <p>{t.form.rolesLoading}</p> : (
          <Controller
            control={control}
            name="roles"
            render={({ field }) => (
              <CheckboxGroup
                legend={t.form.roles}
                options={m.roleOptions.map((r) => ({ value: r.name, label: roleLabel(r.name) }))}
                value={field.value}
                onChange={field.onChange}
                error={errors.roles?.message}
              />
            )}
          />
        )}
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>{m.isSubmitting ? t.form.creating : t.form.submit}</Button>
        </div>
      </form>
    </Modal>
  );
}
