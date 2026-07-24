import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import Navbar from '../components/layout/Navbar.jsx';
import DashboardSidebar from '../components/layout/DashboardSidebar.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import PageTransition from '../components/motion/PageTransition.jsx';

export default function DashboardLayout() {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="mx-auto flex max-w-container flex-col gap-8 px-6 py-10 lg:flex-row lg:px-8">
        <DashboardSidebar />
        <main className="flex-1 pb-10">
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
