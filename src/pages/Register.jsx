import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { useToast } from '../contexts/toast.jsx';
import * as authApi from '../api/auth.api.js';

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await authApi.register(form);
      toast.success(`Account created for ${res.data.user.username}. You can now sign in.`);
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-12 lg:px-8">
      <Reveal className="w-full max-w-md">
        <Card glow={false} className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Join BlackVault</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Create your workspace account</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required minLength={3} autoComplete="username" />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
              autoComplete="new-password"
            />
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-sm text-foreground-muted">
            Already have an account?{' '}
            <Link to="/login" className="focus-glow rounded font-semibold text-foreground transition hover:text-foreground/80">
              Sign in
            </Link>
          </p>
        </Card>
      </Reveal>
    </section>
  );
}
