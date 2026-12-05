import { SystemRoles } from '@/shared/domain/types/access';
import type { UserStatus } from '../../domain/entities/ManagedUser';

export const userAdminContent = {
  title: 'Users and roles',
  description: 'Create portal accounts, assign roles and suspend access. Every change is recorded in the audit log.',
  addUser: 'Add user',
  filters: { search: 'Search by name or email', role: 'Role', status: 'Status', all: 'All' },
  columns: { user: 'User', roles: 'Roles', status: 'Status', actions: 'Actions' },
  noName: 'No name recorded',
  you: '(you)',
  empty: 'No users match these filters.',
  statuses: { ACTIVE: 'Active', SUSPENDED: 'Suspended' } satisfies Record<UserStatus, string>,
  roleLabels: {
    [SystemRoles.SUPER_ADMIN]: 'Super admin',
    [SystemRoles.REGISTRAR]: 'Registrar',
    [SystemRoles.FINANCE_ADMIN]: 'Finance administrator',
    [SystemRoles.FINANCE_OFFICER]: 'Finance officer',
    [SystemRoles.HOD]: 'Head of department',
    [SystemRoles.LECTURER]: 'Lecturer',
    [SystemRoles.STUDENT]: 'Student',
  } as Readonly<Record<string, string>>,
  actions: { roles: 'Roles', suspend: 'Suspend', reactivate: 'Reactivate' },
  form: {
    title: 'Add user',
    email: 'Email',
    fullName: 'Full name',
    roles: 'Roles',
    submit: 'Create user',
    creating: 'Creating…',
    rolesLoading: 'Loading roles…',
  },
  rolesModal: { title: (who: string): string => `Roles for ${who}`, save: 'Save roles', unchanged: 'No changes to save.' },
  confirm: {
    suspendTitle: 'Suspend user',
    suspendMessage: (who: string): string => `${who} will be signed out and unable to sign in until reactivated.`,
    reactivateTitle: 'Reactivate user',
    reactivateMessage: (who: string): string => `${who} will be able to sign in again with their existing roles.`,
  },
  validation: {
    issue: { required: 'This field is required.', invalid: 'Enter a valid value.' } as Readonly<Record<string, string>>,
    rolesRequired: 'Select at least one role.',
    selfSuspend: 'You cannot change your own status.',
    selfDemote: 'You cannot remove your own super admin role.',
  },
} as const;

/** Display name for a role: friendly text for known roles, the raw name for new backend roles. */
export const roleLabel = (role: string): string => userAdminContent.roleLabels[role] ?? role;
