import { useCallback, useEffect, useState } from 'react';
import { Search, ShieldCheck, ShieldOff, UserX, Users, KeyRound } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Tooltip from '../../components/ui/Tooltip.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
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
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);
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

  const openReset = (targetUser) => {
    setResetTarget(targetUser);
    setNewPassword('');
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setResetting(true);
    try {
      await usersApi.resetUserPassword(resetTarget.id, newPassword);
      toast.success(`Password reset for ${resetTarget.username}`);
      setResetTarget(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to reset password');
    } finally {
      setResetting(false);
    }
  };

  return (
    <div>
      <Reveal>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Manage Users</h1>
          <p className="mt-2 text-sm text-foreground-secondary">Search users, adjust roles, and manage account status.</p>
        </div>
      </Reveal>

      <div className="mt-6 flex flex-wrap gap-4">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground-muted" aria-hidden="true" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by username or email…" className="pl-10" />
        </div>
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
          <EmptyState icon={Users} title="No users found" description="Try a different search term or filter." />
        ) : (
          <Stagger mode="mount" itemKey={users.map((u) => u.id).join(',')} className="space-y-3">
            {users.map((u) => (
              <StaggerItem key={u.id}>
                <Card glow={false} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground">{u.username}</p>
                      <Badge variant={u.role === 'admin' ? 'cyan' : 'default'}>{u.role}</Badge>
                      {!u.isActive && <Badge variant="danger">Deactivated</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-foreground-muted">
                      {u.email} • Joined {formatDate(u.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Tooltip content={u.role === 'admin' ? 'Revoke admin' : 'Make admin'}>
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => handleRoleToggle(u)}
                        disabled={u.id === currentUser.id}
                        aria-label={u.role === 'admin' ? `Revoke admin for ${u.username}` : `Make ${u.username} admin`}
                      >
                        {u.role === 'admin' ? <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                      </Button>
                    </Tooltip>
                    <Button variant="secondary" size="small" onClick={() => handleStatusToggle(u)} disabled={u.id === currentUser.id}>
                      {u.isActive ? 'Deactivate' : 'Reactivate'}
                    </Button>
                    <Tooltip content="Reset password">
                      <Button variant="secondary" size="small" onClick={() => openReset(u)} aria-label={`Reset password for ${u.username}`}>
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Remove user">
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => setPendingAction(u)}
                        disabled={u.id === currentUser.id}
                        aria-label={`Remove ${u.username}`}
                      >
                        <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Tooltip>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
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

      <Modal open={!!resetTarget} onClose={() => setResetTarget(null)} title={resetTarget ? `Reset password for ${resetTarget.username}` : 'Reset password'}>
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <p className="text-xs text-foreground-muted">This signs the user out of all devices and requires them to log in again with the new password.</p>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setResetTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" disabled={resetting}>
              {resetting ? 'Resetting…' : 'Reset password'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
