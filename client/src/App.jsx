import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

import Sidebar        from './components/common/Sidebar';
import ProtectedRoute from './components/common/ProtectedRoute';

import HomePage            from './pages/HomePage';
import LoginPage           from './pages/LoginPage';
import RegisterPage        from './pages/RegisterPage';
import AdminDashboard      from './pages/admin/AdminDashboard';
import AdminVolunteers     from './pages/admin/AdminVolunteers';
import AdminActivities     from './pages/admin/AdminActivities';
import VolunteerDashboard  from './pages/volunteer/VolunteerDashboard';
import VolunteerProfile    from './pages/volunteer/VolunteerProfile';
import VolunteerActivities from './pages/volunteer/VolunteerActivities';

// Layout wrapper for authenticated users (sidebar + main content area)
const AuthenticatedLayout = ({ children }) => (
  <div className="app-shell">
    <Sidebar />
    <main className="main-content">{children}</main>
  </div>
);

// Smart redirect: send already-logged-in users to their dashboard
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  return children;
};

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/" element={<HomePage />} />
    <Route path="/login"    element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
    <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />

    {/* Admin */}
    <Route path="/admin" element={
      <ProtectedRoute role="admin">
        <AuthenticatedLayout><AdminDashboard /></AuthenticatedLayout>
      </ProtectedRoute>
    } />
    <Route path="/admin/volunteers" element={
      <ProtectedRoute role="admin">
        <AuthenticatedLayout><AdminVolunteers /></AuthenticatedLayout>
      </ProtectedRoute>
    } />
    <Route path="/admin/activities" element={
      <ProtectedRoute role="admin">
        <AuthenticatedLayout><AdminActivities /></AuthenticatedLayout>
      </ProtectedRoute>
    } />

    {/* Volunteer */}
    <Route path="/dashboard" element={
      <ProtectedRoute role="volunteer">
        <AuthenticatedLayout><VolunteerDashboard /></AuthenticatedLayout>
      </ProtectedRoute>
    } />
    <Route path="/profile" element={
      <ProtectedRoute role="volunteer">
        <AuthenticatedLayout><VolunteerProfile /></AuthenticatedLayout>
      </ProtectedRoute>
    } />
    <Route path="/activities" element={
      <ProtectedRoute role="volunteer">
        <AuthenticatedLayout><VolunteerActivities /></AuthenticatedLayout>
      </ProtectedRoute>
    } />

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
