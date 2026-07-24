import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Use as a layout route guard: <Route element={<ProtectedRoute role="teacher" />}>...</Route>
// or wrap a single element directly: <ProtectedRoute role="teacher"><Page /></ProtectedRoute>
export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#fbf6ec] text-neutral-500">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
}
