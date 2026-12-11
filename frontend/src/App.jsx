import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AppLayout from './layouts/AppLayout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardSandboxPage from './pages/DashboardSandboxPage';
import UsersDirectoryPage from './pages/UsersDirectoryPage';
import PermissionsMatrixPage from './pages/PermissionsMatrixPage';
import AccessDeniedLogsPage from './pages/AccessDeniedLogsPage';
import ToastHost from './components/ToastHost';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8FC] text-[#475569]">
        <div className="rounded-lg border border-[#E2E8F0] bg-white px-6 py-4 text-sm shadow-sm">
          Loading session...
        </div>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnly({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <>
      <ToastHost />
      <Routes>
        <Route
          path="/login"
          element={
            <PublicOnly>
              <LoginPage />
            </PublicOnly>
          }
        />
        <Route
          path="/register"
          element={
            <PublicOnly>
              <RegisterPage />
            </PublicOnly>
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardSandboxPage />} />
          <Route path="users" element={<UsersDirectoryPage />} />
          <Route path="matrix" element={<PermissionsMatrixPage />} />
          <Route path="logs" element={<AccessDeniedLogsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
