import { Link } from 'react-router-dom';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center px-6 py-12 lg:px-8">
      <Card className="max-w-lg text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">404 error</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Page not found</h1>
        <p className="mt-4 text-sm leading-7 text-slate-400">The page you are looking for does not exist or has been moved.</p>
        <div className="mt-8 flex justify-center">
          <Link to="/"><Button>Return home</Button></Link>
        </div>
      </Card>
    </section>
  );
}
