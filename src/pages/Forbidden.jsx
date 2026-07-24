import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/motion/Reveal.jsx';

export default function Forbidden() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-12 lg:px-8">
      <Reveal>
        <Card glow={false} className="max-w-lg text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-border bg-white/[0.03]">
            <ShieldAlert className="h-5 w-5 text-foreground-muted" aria-hidden="true" />
          </div>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-foreground-muted">403 error</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">Access denied</h1>
          <p className="mt-4 text-sm leading-7 text-foreground-secondary">
            You don&apos;t have permission to view this page. If you believe this is a mistake, contact an administrator.
          </p>
          <div className="mt-8 flex justify-center">
            <Link to="/">
              <Button>Return home</Button>
            </Link>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}
