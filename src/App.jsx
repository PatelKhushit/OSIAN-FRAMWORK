import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicRoute from './components/PublicRoute.jsx';
import PageLoader from './components/PageLoader.jsx';
import { TooltipProvider } from './components/ui/Tooltip.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const ToolExplorer = lazy(() => import('./pages/ToolExplorer.jsx'));
const ToolDetail = lazy(() => import('./pages/ToolDetail.jsx'));
const Categories = lazy(() => import('./pages/Categories.jsx'));
const CategoryDetail = lazy(() => import('./pages/CategoryDetail.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const Forbidden = lazy(() => import('./pages/Forbidden.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

const DashboardHome = lazy(() => import('./pages/dashboard/DashboardHome.jsx'));
const Favorites = lazy(() => import('./pages/dashboard/Favorites.jsx'));
const History = lazy(() => import('./pages/dashboard/History.jsx'));
const MyReviews = lazy(() => import('./pages/dashboard/MyReviews.jsx'));
const Profile = lazy(() => import('./pages/dashboard/Profile.jsx'));
const Settings = lazy(() => import('./pages/dashboard/Settings.jsx'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminTools = lazy(() => import('./pages/admin/AdminTools.jsx'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories.jsx'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const AdminPremium = lazy(() => import('./pages/admin/AdminPremium.jsx'));
const AdminAnalytics = lazy(() => import('./pages/admin/AdminAnalytics.jsx'));
const AdminLogs = lazy(() => import('./pages/admin/AdminLogs.jsx'));

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/tools" element={<ToolExplorer />} />
              <Route path="/tools/:slug" element={<ToolDetail />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/:slug" element={<CategoryDetail />} />
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />
              <Route path="/403" element={<Forbidden />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardHome />} />
                <Route path="/dashboard/favorites" element={<Favorites />} />
                <Route path="/dashboard/history" element={<History />} />
                <Route path="/dashboard/reviews" element={<MyReviews />} />
                <Route path="/dashboard/profile" element={<Profile />} />
                <Route path="/dashboard/settings" element={<Settings />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute requireAdmin />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/tools" element={<AdminTools />} />
                <Route path="/admin/categories" element={<AdminCategories />} />
                <Route path="/admin/reviews" element={<AdminReviews />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/premium" element={<AdminPremium />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/admin/logs" element={<AdminLogs />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </TooltipProvider>
    </MotionConfig>
  );
}

export default App;
