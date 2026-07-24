import { useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Input from '../../components/ui/Input.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Button from '../../components/ui/Button.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import { useAuth } from '../../contexts/auth.jsx';
import { useToast } from '../../contexts/toast.jsx';
import * as usersApi from '../../api/users.api.js';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ email: user?.email || '', bio: user?.bio || '', avatarUrl: user?.avatarUrl || '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await usersApi.updateMe(form);
      setUser(res.data.user);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Reveal>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Profile</h1>
          <p className="mt-2 text-sm text-foreground-secondary">Update how your account appears across BlackVault.</p>
        </div>
      </Reveal>

      <Reveal>
        <Card className="mt-6 max-w-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Username" value={user?.username || ''} disabled className="opacity-60" />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <Input label="Avatar URL" value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} placeholder="https://…" />
            <Textarea label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={280} />
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </form>
        </Card>
      </Reveal>
    </div>
  );
}
