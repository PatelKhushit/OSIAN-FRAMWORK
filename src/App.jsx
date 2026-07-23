import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicRoute from './components/PublicRoute.jsx';
import MainLayout from './layouts/MainLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import Home from './pages/Home.jsx';
import ToolExplorer from './pages/ToolExplorer.jsx';
import ToolDetail from './pages/ToolDetail.jsx';
import Categories from './pages/Categories.jsx';
import CategoryDetail from './pages/CategoryDetail.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Forbidden from './pages/Forbidden.jsx';
import NotFound from './pages/NotFound.jsx';

import DashboardHome from './pages/dashboard/DashboardHome.jsx';
import Favorites from './pages/dashboard/Favorites.jsx';
import History from './pages/dashboard/History.jsx';
import MyReviews from './pages/dashboard/MyReviews.jsx';
import Profile from './pages/dashboard/Profile.jsx';
import Settings from './pages/dashboard/Settings.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminTools from './pages/admin/AdminTools.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminReviews from './pages/admin/AdminReviews.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminPremium from './pages/admin/AdminPremium.jsx';
import AdminAnalytics from './pages/admin/AdminAnalytics.jsx';
import AdminLogs from './pages/admin/AdminLogs.jsx';

function App() {
  return (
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
  );
}

export default App;
