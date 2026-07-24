import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/auth.jsx';

export default function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-sm text-foreground-muted">Restoring session…</div>;
  }
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
