import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar.jsx';
import DashboardSidebar from '../components/layout/DashboardSidebar.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(135deg,_#020617,_#111827)] text-slate-100">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 lg:flex-row lg:px-8">
        <DashboardSidebar />
        <main className="flex-1 pb-10">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
