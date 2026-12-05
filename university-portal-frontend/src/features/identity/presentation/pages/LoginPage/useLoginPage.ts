import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../shared/presentation/routes';
import { describeLoginError, type LoginErrorView } from '../../forms/describeLoginError';
import { loginFormSchema, type LoginFormValues } from '../../forms/loginFormSchema';
import { useAuth } from '../../hooks/useAuth';

export interface LoginPageModel {
  readonly register: UseFormRegister<LoginFormValues>;
  readonly errors: FieldErrors<LoginFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: LoginErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Where to go after sign-in: the page the user was sent away from, else the dashboard. */
function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const from = (state as { from: unknown }).from;
    if (typeof from === 'string' && from.startsWith('/')) return from;
  }
  return ROUTES.dashboard;
}

/** Logic for LoginPage. The view receives this model and renders it. */
export function useLoginPage(): LoginPageModel {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState<LoginErrorView | null>(null);
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (error) {
      setFormError(describeLoginError(error));
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    formError,
    onSubmit,
  };
}
