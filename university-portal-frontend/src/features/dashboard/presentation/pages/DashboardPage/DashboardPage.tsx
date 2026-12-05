import { dashboardContent as t } from '../../content/dashboardContent';
import styles from './DashboardPage.module.css';
import { useDashboardPage } from './useDashboardPage';

/** View only. */
export function DashboardPage() {
  const { email, roles, permissionCount } = useDashboardPage();
  return (
    <section>
      <h1 className={styles['title']}>{t.welcome}</h1>
      <p className={styles['email']}>{email}</p>
      <dl className={styles['facts']}>
        <div>
          <dt>{t.rolesLabel}</dt>
          <dd>
            {roles.length === 0 ? t.noRoles : roles.map((role) => (
              <span key={role} className={styles['role']}>{role}</span>
            ))}
          </dd>
        </div>
        <div>
          <dt>{t.permissionsLabel}</dt>
          <dd>{permissionCount}</dd>
        </div>
      </dl>
    </section>
  );
}
