import { environment } from '../../../../../shared/infrastructure/config/environment';
import { Button } from '../../../../../shared/presentation/components/Button';
import { ErrorBanner } from '../../../../../shared/presentation/components/ErrorBanner';
import { Input } from '../../../../../shared/presentation/components/Input';
import { AuthLayout } from '../../../../../shared/presentation/layouts/AuthLayout';
import { loginContent as t } from '../../content/loginContent';
import styles from './LoginPage.module.css';
import { useLoginPage } from './useLoginPage';

/** View only: all state and behaviour come from useLoginPage. */
export function LoginPage() {
  const { register, errors, isSubmitting, formError, onSubmit } = useLoginPage();
  return (
    <AuthLayout
      brand={environment.appName}
      headline={t.heroHeadline}
      subline={t.heroSubline}
      footer={`© ${new Date().getFullYear()} ${environment.appName}`}
    >
      <h2 className={styles['title']}>{t.title}</h2>
      <p className={styles['subtitle']}>{t.subtitle}</p>
      <form className={styles['form']} onSubmit={onSubmit} noValidate>
        {formError ? <ErrorBanner message={formError.message} reference={formError.reference} /> : null}
        <Input label={t.emailLabel} type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
        <Input
          label={t.passwordLabel}
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <label className={styles['remember']}>
          <input type="checkbox" {...register('remember')} />
          {t.rememberLabel}
        </label>
        <Button type="submit" variant="accent" loading={isSubmitting}>
          {isSubmitting ? t.submitting : t.submit}
        </Button>
      </form>
    </AuthLayout>
  );
}
