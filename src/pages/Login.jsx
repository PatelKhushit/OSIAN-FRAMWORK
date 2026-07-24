import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import Reveal from '../components/motion/Reveal.jsx';
import { useAuth } from '../contexts/auth.jsx';
import { useToast } from '../contexts/toast.jsx';
import * as authApi from '../api/auth.api.js';

export default function Login() {
  const [form, setForm] = useState({ emailOrUsername: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const { setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const res = await authApi.login(form);
      setUser(res.data.user);
      toast.success(`Welcome back, ${res.data.user.username}!`);
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-12 lg:px-8">
      <Reveal className="w-full max-w-md">
        <Card glow={false} className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">Secure sign-in</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Access your BlackVault workspace</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Username or email"
              value={form.emailOrUsername}
              onChange={(e) => setForm({ ...form, emailOrUsername: e.target.value })}
              required
              autoComplete="username"
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              autoComplete="current-password"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="focus-glow rounded text-xs font-semibold text-foreground-muted transition hover:text-foreground"
              >
                Forgot password?
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-foreground-muted">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="focus-glow rounded font-semibold text-foreground transition hover:text-foreground/80">
              Create one
            </Link>
          </p>
        </Card>
      </Reveal>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Forgot your password?">
        <p className="text-sm text-foreground-secondary">
          Password resets are handled by a BlackVault administrator. Reach out to your workspace admin with the email address on your account, and they can set a new password for you from the admin panel.
        </p>
        <div className="mt-6 flex justify-end">
          <Button onClick={() => setForgotOpen(false)}>Got it</Button>
        </div>
      </Modal>
    </section>
  );
}
