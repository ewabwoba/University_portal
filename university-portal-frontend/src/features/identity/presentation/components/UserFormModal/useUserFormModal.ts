import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { userAdminContent } from '../../content/userAdminContent';
import { userFormSchema, type UserFormValues } from '../../forms/userFormSchema';
import { useCreateUser, useRoles } from '../../hooks/useUserAdmin';

const translate = (message: string): string => userAdminContent.validation.issue[message] ?? message;

/** Logic for UserFormModal: create a user with one or more roles. */
export function useUserFormModal(onDone: () => void) {
  const create = useCreateUser();
  const roles = useRoles();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: { email: '', fullName: '', roles: [] },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await create.mutateAsync(values);
      onDone();
    } catch (error) {
      const marked = applyFieldErrors(error, form.setError, ['email', 'fullName', 'roles'], translate);
      if (marked === 0) setFormError(describeAppError(error));
    }
  });

  return {
    form,
    roleOptions: (roles.data ?? []).map((role) => ({ name: role.name })),
    rolesLoading: roles.isPending,
    formError,
    isSubmitting: form.formState.isSubmitting,
    onSubmit,
  };
}
