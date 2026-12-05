import { Button } from '@/shared/presentation/components/Button';
import { ConfirmDialog } from '@/shared/presentation/components/ConfirmDialog';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import type { ManagedUser } from '../../../domain/entities/ManagedUser';
import { UserFormModal } from '../../components/UserFormModal';
import { UserRolesModal } from '../../components/UserRolesModal';
import { roleLabel, userAdminContent as t } from '../../content/userAdminContent';
import styles from './UserListPage.module.css';
import { useUserListPage } from './useUserListPage';

/** View only: renders the model from useUserListPage. */
export function UserListPage() {
  const m = useUserListPage();
  const roleOptions = [{ value: '', label: t.filters.all }, ...m.roleNames.map((name) => ({ value: name, label: roleLabel(name) }))];
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((s) => ({ value: s, label: t.statuses[s] }))];

  const columns: DataTableColumn<ManagedUser>[] = [
    {
      key: 'user',
      header: t.columns.user,
      render: (u) => (
        <>
          <strong>{u.fullName ?? t.noName}{u.id === m.actorId ? ` ${t.you}` : ''}</strong>
          <span className={styles['sub']}>{u.email}</span>
        </>
      ),
    },
    { key: 'roles', header: t.columns.roles, render: (u) => u.roles.map(roleLabel).join(', ') },
    { key: 'status', header: t.columns.status, render: (u) => <StatusBadge tone={u.status === 'ACTIVE' ? 'success' : 'danger'} label={t.statuses[u.status]} /> },
    {
      key: 'actions',
      header: t.columns.actions,
      render: (u) => (
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={() => m.openRoles(u)}>{t.actions.roles}</Button>
          {m.canChangeStatus(u) ? (
            <Button variant="ghost" onClick={() => m.openStatus(u)}>{u.status === 'ACTIVE' ? t.actions.suspend : t.actions.reactivate}</Button>
          ) : null}
        </div>
      ),
    },
  ];

  const statusTarget = m.modal.mode === 'status' ? m.modal.user : null;
  return (
    <section>
      <PageHeader title={t.title} description={t.description} actions={<Button variant="accent" onClick={m.openCreate}>{t.addUser}</Button>} />
      <div className={styles['filters']}>
        <Input label={t.filters.search} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.filters.role} options={roleOptions} value={m.role} onChange={(e) => m.changeRole(e.target.value)} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatusFilter(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(u) => u.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode === 'create' ? <UserFormModal onClose={m.closeModal} /> : null}
      {m.modal.mode === 'roles' ? <UserRolesModal user={m.modal.user} actorId={m.actorId} onClose={m.closeModal} /> : null}
      {statusTarget ? (
        <ConfirmDialog
          title={statusTarget.status === 'ACTIVE' ? t.confirm.suspendTitle : t.confirm.reactivateTitle}
          message={(statusTarget.status === 'ACTIVE' ? t.confirm.suspendMessage : t.confirm.reactivateMessage)(statusTarget.fullName ?? statusTarget.email)}
          confirmLabel={statusTarget.status === 'ACTIVE' ? t.actions.suspend : t.actions.reactivate}
          isBusy={m.isChangingStatus}
          error={m.statusError}
          onConfirm={() => void m.confirmStatus(statusTarget)}
          onClose={m.closeModal}
        />
      ) : null}
    </section>
  );
}
