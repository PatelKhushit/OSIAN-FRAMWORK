import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useAuth } from '../../contexts/auth.jsx';
import { useToast } from '../../contexts/toast.jsx';
import * as usersApi from '../../api/users.api.js';

export default function Settings() {
  const { logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await usersApi.changePassword(passwordForm);
      toast.success('Password updated. Please sign in again.');
      setPasswordForm({ currentPassword: '', newPassword: '' });
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    setConfirmOpen(false);
    try {
      await usersApi.deactivateMe();
      toast.success('Account deactivated');
      await logout();
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to deactivate account');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-2 text-sm text-slate-400">Manage your account security.</p>
      </div>

      <Card className="max-w-xl">
        <h2 className="text-lg font-semibold text-white">Change password</h2>
        <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
          <Input
            label="Current password"
            type="password"
            value={passwordForm.currentPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
            required
            autoComplete="current-password"
          />
          <Input
            label="New password"
            type="password"
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            required
            minLength={6}
            autoComplete="new-password"
          />
          <Button type="submit" disabled={saving}>
            {saving ? 'Updating…' : 'Update password'}
          </Button>
        </form>
      </Card>

      <Card className="max-w-xl border-rose-900/40">
        <h2 className="text-lg font-semibold text-rose-300">Danger zone</h2>
        <p className="mt-2 text-sm text-slate-400">
          Deactivating your account will sign you out and disable access. This can be reversed by an administrator.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setConfirmOpen(true)}>
          Deactivate account
        </Button>
      </Card>

      <ConfirmDialog
        open={confirmOpen}
        title="Deactivate account?"
        message="You will be signed out immediately and won't be able to log back in until an administrator reactivates your account."
        confirmLabel="Deactivate"
        danger
        onConfirm={handleDeactivate}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
