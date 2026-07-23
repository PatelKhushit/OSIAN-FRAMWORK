import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useToast } from '../../contexts/toast.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import { useAuth } from '../../contexts/auth.jsx';
import { formatDate } from '../../lib/utils.js';
import * as usersApi from '../../api/users.api.js';

export default function AdminUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [roleFilter, setRoleFilter] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    usersApi
      .listUsers({ search: debouncedSearch, role: roleFilter || undefined, page, limit: 10 })
      .then((res) => {
        setUsers(res.data);
        setPagination(res.pagination);
      })
      .catch(() => setUsers([]));
  }, [debouncedSearch, roleFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRoleToggle = async (targetUser) => {
    try {
      const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
      await usersApi.updateUser(targetUser.id, { role: nextRole });
      toast.success(`${targetUser.username} is now ${nextRole === 'admin' ? 'an administrator' : 'a standard user'}`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update role');
    }
  };

  const handleStatusToggle = async (targetUser) => {
    try {
      await usersApi.updateUser(targetUser.id, { isActive: !targetUser.isActive });
      toast.success(targetUser.isActive ? `${targetUser.username} deactivated` : `${targetUser.username} reactivated`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update status');
    }
  };

  const handleDelete = async () => {
    const targetUser = pendingAction;
    setPendingAction(null);
    try {
      await usersApi.deleteUser(targetUser.id);
      toast.success(`${targetUser.username} removed`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to remove user');
    }
  };

  return (
    <div>
      <div>
        <h1 className="text-2xl font-semibold text-white">Manage Users</h1>
        <p className="mt-2 text-sm text-slate-400">Search users, adjust roles, and manage account status.</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-4">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username or email…" className="max-w-sm" />
        <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="max-w-xs">
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </Select>
      </div>

      <div className="mt-6 space-y-3">
        {users === null ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)
        ) : users.length === 0 ? (
          <p className="text-sm text-slate-400">No users found.</p>
        ) : (
          users.map((u) => (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-white">{u.username}</p>
                  <Badge variant={u.role === 'admin' ? 'cyan' : 'default'}>{u.role}</Badge>
                  {!u.isActive && <Badge variant="danger">Deactivated</Badge>}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {u.email} • Joined {formatDate(u.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="small" onClick={() => handleRoleToggle(u)} disabled={u.id === currentUser.id}>
                  {u.role === 'admin' ? 'Revoke admin' : 'Make admin'}
                </Button>
                <Button variant="secondary" size="small" onClick={() => handleStatusToggle(u)} disabled={u.id === currentUser.id}>
                  {u.isActive ? 'Deactivate' : 'Reactivate'}
                </Button>
                <Button variant="ghost" size="small" onClick={() => setPendingAction(u)} disabled={u.id === currentUser.id}>
                  Remove
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />

      <ConfirmDialog
        open={!!pendingAction}
        title="Remove user?"
        message={pendingAction ? `This deactivates "${pendingAction.username}"'s account and revokes all sessions.` : ''}
        confirmLabel="Remove"
        danger
        onConfirm={handleDelete}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
