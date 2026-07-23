import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/auth.jsx';

export default function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">Restoring session…</div>;
  }
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}
